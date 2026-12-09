import json
import re
from typing import List, Optional
from fastapi import APIRouter, Query

from ..database import current_year_month, get_db
from ..models import DiscoverResponse, PublicPortfolioCard

router = APIRouter(prefix="/api/discover", tags=["discover"])

TAG_RE = re.compile(r"<[^>]+>")


def _row_to_card(row) -> PublicPortfolioCard:
    user_id = row["user_id"]
    portfolio_id = row["id"]
    is_primary = bool(row["is_primary"])
    has_avatar = bool(row["avatar_filename"])
    has_resume = bool(row["resume_filename"])
    asset_prefix = f"/users/{user_id}/portfolios/{portfolio_id}"
    return PublicPortfolioCard(
        portfolio_id=portfolio_id,
        user_id=user_id,
        username=row["username"],
        portfolio_name=row["portfolio_name"] or "",
        full_name=row["full_name"] or row["username"],
        title=row["title"],
        bio=row["bio"],
        location=row["location"],
        links=json.loads(row["links_json"] or "[]"),
        open_to_job=bool(row["open_to_job"]),
        views=row["views"],
        monthly_views=row["monthly_views"] or 0,
        has_avatar=has_avatar,
        has_resume=has_resume,
        avatar_url=f"{asset_prefix}/avatar" if has_avatar else None,
        portfolio_url=f"/users/{user_id}/portfolio" if is_primary else f"{asset_prefix}/portfolio",
        resume_url=f"{asset_prefix}/resume" if has_resume else None,
        updated_at=row["updated_at"],
    )


def _matches_query(row, query: str) -> bool:
    q = query.lower().strip()
    if not q:
        return True
    plain_sections = TAG_RE.sub(" ", row["sections_json"] or "")
    haystack = " ".join(
        [
            str(row["username"] or ""),
            str(row["full_name"] or ""),
            str(row["title"] or ""),
            str(row["bio"] or ""),
            str(row["location"] or ""),
            str(row["links_json"] or ""),
            plain_sections,
        ]
    ).lower()
    return q in haystack


@router.get("", response_model=DiscoverResponse)
def discover(
    q: Optional[str] = Query(default=None),
    open_only: bool = Query(default=False),
):
    ym = current_year_month()
    with get_db() as conn:
        total_portfolios = conn.execute("SELECT COUNT(*) AS cnt FROM portfolios").fetchone()["cnt"]
        public_rows = conn.execute(
            """
            SELECT p.*, u.username, COALESCE(m.views, 0) AS monthly_views
            FROM portfolios p
            JOIN users u ON u.id = p.user_id
            LEFT JOIN portfolio_monthly_views m
              ON m.portfolio_id = p.id AND m.year_month = ?
            WHERE p.is_public = 1
            """,
            (ym,),
        ).fetchall()

    public_portfolios = len(public_rows)
    open_to_job_count = sum(1 for r in public_rows if r["open_to_job"] == 1)

    most_visited_rows = sorted(
        public_rows,
        key=lambda r: (r["monthly_views"] or 0, r["views"]),
        reverse=True,
    )[:24]
    open_to_job_rows = [
        r
        for r in sorted(public_rows, key=lambda r: r["updated_at"], reverse=True)
        if r["open_to_job"] == 1
    ][:12]
    recent_rows = sorted(public_rows, key=lambda r: r["updated_at"], reverse=True)[:12]

    search_results: List[PublicPortfolioCard] = []
    if (q and q.strip()) or open_only:
        filtered = [
            r
            for r in public_rows
            if (not open_only or r["open_to_job"] == 1) and _matches_query(r, q or "")
        ]
        filtered.sort(key=lambda r: (r["monthly_views"] or 0, r["views"], r["updated_at"]), reverse=True)
        search_results = [_row_to_card(r) for r in filtered]

    return DiscoverResponse(
        total_portfolios=total_portfolios,
        public_portfolios=public_portfolios,
        open_to_job_count=open_to_job_count,
        most_visited=[_row_to_card(r) for r in most_visited_rows],
        open_to_job=[_row_to_card(r) for r in open_to_job_rows],
        recently_added=[_row_to_card(r) for r in recent_rows],
        search_results=search_results,
    )
