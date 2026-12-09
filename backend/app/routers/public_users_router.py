import mimetypes
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, HTMLResponse

from ..config import get_user_dir
from ..database import current_year_month, get_db
from ..templates_engine import render_portfolio_html

router = APIRouter(prefix="/users", tags=["public-users"])


@router.get("/{user_id}/portfolio", response_class=HTMLResponse)
def view_user_portfolio(user_id: str):
    """Serve the user's rendered portfolio (accessible by link even if private) and count visits."""
    with get_db() as conn:
        row = conn.execute(
            """
            SELECT p.*, u.username
            FROM portfolios p
            JOIN users u ON u.id = p.user_id
            WHERE p.user_id = ?
            """,
            (user_id,),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Portfolio not found")

        conn.execute("UPDATE portfolios SET views = views + 1 WHERE user_id = ?", (user_id,))
        conn.execute(
            """
            INSERT INTO portfolio_monthly_views (user_id, year_month, views)
            VALUES (?, ?, 1)
            ON CONFLICT(user_id, year_month) DO UPDATE SET views = views + 1
            """,
            (user_id, current_year_month()),
        )
        portfolio = dict(row)

    uploaded_html = ""
    if portfolio.get("html_mode") == "upload" and portfolio.get("uploaded_html_filename"):
        uploaded_path = get_user_dir(user_id) / portfolio["uploaded_html_filename"]
        if uploaded_path.exists():
            uploaded_html = uploaded_path.read_text(encoding="utf-8", errors="replace")

    portfolio["links"] = portfolio.pop("links_json", "[]")
    portfolio["sections"] = portfolio.pop("sections_json", "[]")
    rendered = render_portfolio_html(portfolio, raw_override_html=uploaded_html)
    return HTMLResponse(content=rendered, status_code=200)


@router.get("/{user_id}/resume")
def view_user_resume(user_id: str):
    with get_db() as conn:
        row = conn.execute(
            "SELECT resume_filename FROM portfolios WHERE user_id = ?",
            (user_id,),
        ).fetchone()
        if not row or not row["resume_filename"]:
            raise HTTPException(status_code=404, detail="Resume not found")
        resume_name = row["resume_filename"]

    resume_path = get_user_dir(user_id) / resume_name
    if not resume_path.exists():
        raise HTTPException(status_code=404, detail="Resume file missing on disk")

    return FileResponse(
        path=str(resume_path),
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="user_{user_id}_resume.pdf"'},
    )


@router.get("/{user_id}/avatar")
def view_user_avatar(user_id: str):
    with get_db() as conn:
        row = conn.execute(
            "SELECT avatar_filename FROM portfolios WHERE user_id = ?",
            (user_id,),
        ).fetchone()
        if not row or not row["avatar_filename"]:
            raise HTTPException(status_code=404, detail="Avatar not found")
        avatar_name = row["avatar_filename"]

    avatar_path = get_user_dir(user_id) / avatar_name
    if not avatar_path.exists():
        raise HTTPException(status_code=404, detail="Avatar file missing on disk")

    mime_type, _ = mimetypes.guess_type(str(avatar_path))
    return FileResponse(path=str(avatar_path), media_type=mime_type or "application/octet-stream")


@router.get("/{user_id}/background")
def view_user_background(user_id: str):
    with get_db() as conn:
        row = conn.execute(
            "SELECT bg_filename FROM portfolios WHERE user_id = ?",
            (user_id,),
        ).fetchone()
        if not row or not row["bg_filename"]:
            raise HTTPException(status_code=404, detail="Background image not found")
        bg_name = row["bg_filename"]

    bg_path = get_user_dir(user_id) / bg_name
    if not bg_path.exists():
        raise HTTPException(status_code=404, detail="Background file missing on disk")

    mime_type, _ = mimetypes.guess_type(str(bg_path))
    return FileResponse(path=str(bg_path), media_type=mime_type or "application/octet-stream")
