import mimetypes
from typing import Optional
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, HTMLResponse

from ..database import current_year_month, get_db
from ..templates_engine import render_portfolio_html
from .portfolio_router import resolve_portfolio_asset

router = APIRouter(prefix="/users", tags=["public-users"])


def _load_public_portfolio(conn, user_id: str, portfolio_id: Optional[str] = None):
    if portfolio_id:
        row = conn.execute(
            """
            SELECT p.*, u.username
            FROM portfolios p
            JOIN users u ON u.id = p.user_id
            WHERE p.user_id = ? AND p.id = ?
            """,
            (user_id, portfolio_id),
        ).fetchone()
    else:
        row = conn.execute(
            """
            SELECT p.*, u.username
            FROM portfolios p
            JOIN users u ON u.id = p.user_id
            WHERE p.user_id = ?
            ORDER BY p.is_primary DESC, p.created_at ASC
            LIMIT 1
            """,
            (user_id,),
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    return row


def _serve_portfolio_page(user_id: str, portfolio_id: Optional[str] = None) -> HTMLResponse:
    with get_db() as conn:
        row = _load_public_portfolio(conn, user_id, portfolio_id)
        pid = row["id"]
        conn.execute("UPDATE portfolios SET views = views + 1 WHERE id = ?", (pid,))
        conn.execute(
            """
            INSERT INTO portfolio_monthly_views (portfolio_id, year_month, views)
            VALUES (?, ?, 1)
            ON CONFLICT(portfolio_id, year_month) DO UPDATE SET views = views + 1
            """,
            (pid, current_year_month()),
        )
        portfolio = dict(row)

    uploaded_html = ""
    if portfolio.get("html_mode") == "upload" and portfolio.get("uploaded_html_filename"):
        uploaded_path = resolve_portfolio_asset(user_id, portfolio["id"], portfolio["uploaded_html_filename"])
        if uploaded_path:
            uploaded_html = uploaded_path.read_text(encoding="utf-8", errors="replace")

    portfolio["links"] = portfolio.pop("links_json", "[]")
    portfolio["sections"] = portfolio.pop("sections_json", "[]")
    rendered = render_portfolio_html(portfolio, raw_override_html=uploaded_html)
    return HTMLResponse(content=rendered, status_code=200)


def _serve_asset(user_id: str, portfolio_id: Optional[str], col: str, not_found_label: str):
    with get_db() as conn:
        row = _load_public_portfolio(conn, user_id, portfolio_id)
        pid = row["id"]
        filename = row[col]
        if not filename:
            raise HTTPException(status_code=404, detail=f"{not_found_label} not found")

    asset_path = resolve_portfolio_asset(user_id, pid, filename)
    if not asset_path:
        raise HTTPException(status_code=404, detail=f"{not_found_label} file missing on disk")
    return pid, asset_path


@router.get("/{user_id}/portfolio", response_class=HTMLResponse)
def view_user_primary_portfolio(user_id: str):
    """Serve the user's primary portfolio (accessible by link even if private) and count visits."""
    return _serve_portfolio_page(user_id, None)


@router.get("/{user_id}/portfolios/{portfolio_id}/portfolio", response_class=HTMLResponse)
def view_user_specific_portfolio(user_id: str, portfolio_id: str):
    """Serve a specific portfolio owned by the user and count visits."""
    return _serve_portfolio_page(user_id, portfolio_id)


@router.get("/{user_id}/resume")
def view_user_primary_resume(user_id: str):
    _, resume_path = _serve_asset(user_id, None, "resume_filename", "Resume")
    return FileResponse(
        path=str(resume_path),
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="user_{user_id}_resume.pdf"'},
    )


@router.get("/{user_id}/portfolios/{portfolio_id}/resume")
def view_user_specific_resume(user_id: str, portfolio_id: str):
    pid, resume_path = _serve_asset(user_id, portfolio_id, "resume_filename", "Resume")
    return FileResponse(
        path=str(resume_path),
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="portfolio_{pid}_resume.pdf"'},
    )


@router.get("/{user_id}/avatar")
def view_user_primary_avatar(user_id: str):
    _, avatar_path = _serve_asset(user_id, None, "avatar_filename", "Avatar")
    mime_type, _ = mimetypes.guess_type(str(avatar_path))
    return FileResponse(path=str(avatar_path), media_type=mime_type or "application/octet-stream")


@router.get("/{user_id}/portfolios/{portfolio_id}/avatar")
def view_user_specific_avatar(user_id: str, portfolio_id: str):
    _, avatar_path = _serve_asset(user_id, portfolio_id, "avatar_filename", "Avatar")
    mime_type, _ = mimetypes.guess_type(str(avatar_path))
    return FileResponse(path=str(avatar_path), media_type=mime_type or "application/octet-stream")


@router.get("/{user_id}/background")
def view_user_primary_background(user_id: str):
    _, bg_path = _serve_asset(user_id, None, "bg_filename", "Background")
    mime_type, _ = mimetypes.guess_type(str(bg_path))
    return FileResponse(path=str(bg_path), media_type=mime_type or "application/octet-stream")


@router.get("/{user_id}/portfolios/{portfolio_id}/background")
def view_user_specific_background(user_id: str, portfolio_id: str):
    _, bg_path = _serve_asset(user_id, portfolio_id, "bg_filename", "Background")
    mime_type, _ = mimetypes.guess_type(str(bg_path))
    return FileResponse(path=str(bg_path), media_type=mime_type or "application/octet-stream")
