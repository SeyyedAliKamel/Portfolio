import json
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile

from ..auth import get_current_user
from ..background_engine import BG_ANIMATIONS, get_presets_catalog
from ..config import MAX_AVATAR_BYTES, MAX_HTML_BYTES, MAX_RESUME_BYTES, get_portfolio_dir, get_user_dir
from ..database import get_db, utc_now_iso
from ..models import PortfolioResponse, PortfolioUpdate
from ..templates_engine import TEMPLATES_CATALOG, render_portfolio_html

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])

ALLOWED_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}


def row_to_portfolio_response(row) -> PortfolioResponse:
    """Serialize a joined portfolios + users row into a PortfolioResponse."""
    portfolio_id = row["id"]
    user_id = row["user_id"]
    is_primary = bool(row["is_primary"])
    has_avatar = bool(row["avatar_filename"])
    has_resume = bool(row["resume_filename"])
    has_uploaded_html = bool(row["uploaded_html_filename"])
    has_bg_image = bool(row["bg_filename"])
    asset_prefix = f"/users/{user_id}/portfolios/{portfolio_id}"
    return PortfolioResponse(
        id=portfolio_id,
        user_id=user_id,
        username=row["username"],
        portfolio_name=row["portfolio_name"] or "",
        is_primary=is_primary,
        full_name=row["full_name"],
        title=row["title"],
        bio=row["bio"],
        phone=row["phone"],
        email=row["email"],
        location=row["location"],
        links=json.loads(row["links_json"] or "[]"),
        sections=json.loads(row["sections_json"] or "[]"),
        is_public=bool(row["is_public"]),
        open_to_job=bool(row["open_to_job"]),
        html_mode=row["html_mode"],
        template_id=row["template_id"],
        custom_html=row["custom_html"],
        bg_mode=row["bg_mode"],
        bg_preset=row["bg_preset"],
        bg_animation=row["bg_animation"],
        bg_color=row["bg_color"],
        has_bg_image=has_bg_image,
        background_url=f"{asset_prefix}/background" if has_bg_image else None,
        has_uploaded_html=has_uploaded_html,
        has_avatar=has_avatar,
        has_resume=has_resume,
        resume_filename=row["resume_filename"],
        views=row["views"],
        portfolio_url=f"/users/{user_id}/portfolio" if is_primary else f"{asset_prefix}/portfolio",
        resume_url=f"{asset_prefix}/resume" if has_resume else None,
        avatar_url=f"{asset_prefix}/avatar" if has_avatar else None,
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )


def fetch_portfolio_row(conn, user_id: str, portfolio_id: Optional[str] = None):
    """Fetch an owned portfolio by ID or fall back to the user's primary portfolio."""
    if portfolio_id:
        row = conn.execute(
            """
            SELECT p.*, u.username
            FROM portfolios p
            JOIN users u ON u.id = p.user_id
            WHERE p.id = ? AND p.user_id = ?
            """,
            (portfolio_id, user_id),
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


def resolve_portfolio_asset(user_id: str, portfolio_id: str, filename: str) -> Optional[Path]:
    """Locate an asset file inside the per-portfolio directory, falling back to legacy user dir."""
    if not filename:
        return None
    p_path = get_portfolio_dir(user_id, portfolio_id) / filename
    if p_path.exists():
        return p_path
    legacy_path = get_user_dir(user_id) / filename
    if legacy_path.exists():
        return legacy_path
    return None


@router.get("/templates")
def list_templates():
    return {"templates": TEMPLATES_CATALOG}


@router.get("/backgrounds")
def list_backgrounds():
    return {
        "presets": get_presets_catalog(),
        "animations": BG_ANIMATIONS,
    }


@router.get("/me", response_model=PortfolioResponse)
def get_my_portfolio(
    portfolio_id: Optional[str] = Query(default=None),
    user: dict = Depends(get_current_user),
):
    with get_db() as conn:
        row = fetch_portfolio_row(conn, user["id"], portfolio_id)
        return row_to_portfolio_response(row)


@router.put("/me", response_model=PortfolioResponse)
def update_my_portfolio(
    payload: PortfolioUpdate,
    portfolio_id: Optional[str] = Query(default=None),
    user: dict = Depends(get_current_user),
):
    now = utc_now_iso()
    links_json = json.dumps([item.model_dump() for item in payload.links], ensure_ascii=False)
    sections_json = json.dumps([item.model_dump() for item in payload.sections], ensure_ascii=False)

    with get_db() as conn:
        target = fetch_portfolio_row(conn, user["id"], portfolio_id)
        pid = target["id"]
        next_name = (payload.portfolio_name or "").strip() or target["portfolio_name"] or payload.full_name or user["username"]
        conn.execute(
            """
            UPDATE portfolios
            SET portfolio_name = ?,
                full_name = ?,
                title = ?,
                bio = ?,
                phone = ?,
                email = ?,
                location = ?,
                links_json = ?,
                sections_json = ?,
                is_public = ?,
                open_to_job = ?,
                html_mode = ?,
                template_id = ?,
                custom_html = ?,
                bg_mode = ?,
                bg_preset = ?,
                bg_animation = ?,
                bg_color = ?,
                updated_at = ?
            WHERE id = ? AND user_id = ?
            """,
            (
                next_name,
                payload.full_name,
                payload.title,
                payload.bio,
                payload.phone,
                payload.email,
                payload.location,
                links_json,
                sections_json,
                1 if payload.is_public else 0,
                1 if payload.open_to_job else 0,
                payload.html_mode,
                payload.template_id,
                payload.custom_html,
                payload.bg_mode,
                payload.bg_preset,
                payload.bg_animation,
                payload.bg_color,
                now,
                pid,
                user["id"],
            ),
        )
        row = fetch_portfolio_row(conn, user["id"], pid)
        return row_to_portfolio_response(row)


@router.post("/preview")
def preview_portfolio(
    payload: PortfolioUpdate,
    portfolio_id: Optional[str] = Query(default=None),
    user: dict = Depends(get_current_user),
):
    with get_db() as conn:
        row = fetch_portfolio_row(conn, user["id"], portfolio_id)
        pid = row["id"]
        uploaded_html = ""
        if row["uploaded_html_filename"]:
            uploaded_path = resolve_portfolio_asset(user["id"], pid, row["uploaded_html_filename"])
            if uploaded_path:
                uploaded_html = uploaded_path.read_text(encoding="utf-8", errors="replace")

        data = {
            "id": pid,
            "user_id": user["id"],
            "username": row["username"],
            "full_name": payload.full_name,
            "title": payload.title,
            "bio": payload.bio,
            "phone": payload.phone,
            "email": payload.email,
            "location": payload.location,
            "links": [item.model_dump() for item in payload.links],
            "sections": [item.model_dump() for item in payload.sections],
            "open_to_job": payload.open_to_job,
            "html_mode": payload.html_mode,
            "template_id": payload.template_id,
            "custom_html": payload.custom_html,
            "bg_mode": payload.bg_mode,
            "bg_preset": payload.bg_preset,
            "bg_animation": payload.bg_animation,
            "bg_color": payload.bg_color,
            "bg_filename": row["bg_filename"],
            "avatar_filename": row["avatar_filename"],
            "resume_filename": row["resume_filename"],
            "updated_at": row["updated_at"],
        }
        return {"html": render_portfolio_html(data, raw_override_html=uploaded_html)}


@router.post("/upload-resume", response_model=PortfolioResponse)
async def upload_resume(
    file: UploadFile = File(...),
    portfolio_id: Optional[str] = Query(default=None),
    user: dict = Depends(get_current_user),
):
    filename = file.filename or "resume.pdf"
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed for resume")

    content = await file.read()
    if len(content) > MAX_RESUME_BYTES:
        raise HTTPException(status_code=413, detail="Resume PDF must be 5 MB or smaller")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    with get_db() as conn:
        target = fetch_portfolio_row(conn, user["id"], portfolio_id)
        pid = target["id"]
        p_dir = get_portfolio_dir(user["id"], pid)
        (p_dir / "resume.pdf").write_bytes(content)

        conn.execute(
            "UPDATE portfolios SET resume_filename = ?, updated_at = ? WHERE id = ? AND user_id = ?",
            ("resume.pdf", utc_now_iso(), pid, user["id"]),
        )
        row = fetch_portfolio_row(conn, user["id"], pid)
        return row_to_portfolio_response(row)


@router.delete("/resume", response_model=PortfolioResponse)
def delete_resume(
    portfolio_id: Optional[str] = Query(default=None),
    user: dict = Depends(get_current_user),
):
    with get_db() as conn:
        target = fetch_portfolio_row(conn, user["id"], portfolio_id)
        pid = target["id"]
        dest = get_portfolio_dir(user["id"], pid) / "resume.pdf"
        if dest.exists():
            dest.unlink()
        conn.execute(
            "UPDATE portfolios SET resume_filename = '', updated_at = ? WHERE id = ? AND user_id = ?",
            (utc_now_iso(), pid, user["id"]),
        )
        row = fetch_portfolio_row(conn, user["id"], pid)
        return row_to_portfolio_response(row)


@router.post("/upload-avatar", response_model=PortfolioResponse)
async def upload_avatar(
    file: UploadFile = File(...),
    portfolio_id: Optional[str] = Query(default=None),
    user: dict = Depends(get_current_user),
):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(status_code=400, detail="Allowed image formats: PNG, JPG, JPEG, WEBP, GIF")

    content = await file.read()
    if len(content) > MAX_AVATAR_BYTES:
        raise HTTPException(status_code=413, detail="Avatar image must be 5 MB or smaller")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded image is empty")

    with get_db() as conn:
        target = fetch_portfolio_row(conn, user["id"], portfolio_id)
        pid = target["id"]
        p_dir = get_portfolio_dir(user["id"], pid)
        for old_ext in ALLOWED_IMAGE_EXTS:
            old_file = p_dir / f"avatar{old_ext}"
            if old_file.exists():
                old_file.unlink()

        saved_name = f"avatar{ext}"
        (p_dir / saved_name).write_bytes(content)

        conn.execute(
            "UPDATE portfolios SET avatar_filename = ?, updated_at = ? WHERE id = ? AND user_id = ?",
            (saved_name, utc_now_iso(), pid, user["id"]),
        )
        row = fetch_portfolio_row(conn, user["id"], pid)
        return row_to_portfolio_response(row)


@router.post("/upload-html")
async def upload_html(
    file: UploadFile = File(...),
    portfolio_id: Optional[str] = Query(default=None),
    user: dict = Depends(get_current_user),
):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in {".html", ".htm"}:
        raise HTTPException(status_code=400, detail="Only .html or .htm files are allowed")

    content = await file.read()
    if len(content) > MAX_HTML_BYTES:
        raise HTTPException(status_code=413, detail="HTML file must be 2 MB or smaller")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded HTML file is empty")

    saved_name = "custom.html"
    decoded_html = content.decode("utf-8", errors="replace")

    with get_db() as conn:
        target = fetch_portfolio_row(conn, user["id"], portfolio_id)
        pid = target["id"]
        p_dir = get_portfolio_dir(user["id"], pid)
        (p_dir / saved_name).write_bytes(content)

        conn.execute(
            """
            UPDATE portfolios
            SET uploaded_html_filename = ?,
                html_mode = 'upload',
                updated_at = ?
            WHERE id = ? AND user_id = ?
            """,
            (saved_name, utc_now_iso(), pid, user["id"]),
        )
        row = fetch_portfolio_row(conn, user["id"], pid)
        return {
            "portfolio": row_to_portfolio_response(row),
            "uploaded_html": decoded_html,
        }


@router.post("/upload-background", response_model=PortfolioResponse)
async def upload_background(
    file: UploadFile = File(...),
    portfolio_id: Optional[str] = Query(default=None),
    user: dict = Depends(get_current_user),
):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(status_code=400, detail="Allowed image formats: PNG, JPG, JPEG, WEBP, GIF")

    content = await file.read()
    if len(content) > MAX_AVATAR_BYTES:
        raise HTTPException(status_code=413, detail="Background image must be 5 MB or smaller")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded image is empty")

    with get_db() as conn:
        target = fetch_portfolio_row(conn, user["id"], portfolio_id)
        pid = target["id"]
        p_dir = get_portfolio_dir(user["id"], pid)
        for old_ext in ALLOWED_IMAGE_EXTS:
            old_file = p_dir / f"background{old_ext}"
            if old_file.exists():
                old_file.unlink()

        saved_name = f"background{ext}"
        (p_dir / saved_name).write_bytes(content)

        conn.execute(
            """
            UPDATE portfolios
            SET bg_filename = ?,
                bg_mode = 'upload',
                updated_at = ?
            WHERE id = ? AND user_id = ?
            """,
            (saved_name, utc_now_iso(), pid, user["id"]),
        )
        row = fetch_portfolio_row(conn, user["id"], pid)
        return row_to_portfolio_response(row)


@router.delete("/background", response_model=PortfolioResponse)
def delete_background(
    portfolio_id: Optional[str] = Query(default=None),
    user: dict = Depends(get_current_user),
):
    with get_db() as conn:
        target = fetch_portfolio_row(conn, user["id"], portfolio_id)
        pid = target["id"]
        p_dir = get_portfolio_dir(user["id"], pid)
        for old_ext in ALLOWED_IMAGE_EXTS:
            old_file = p_dir / f"background{old_ext}"
            if old_file.exists():
                old_file.unlink()
        conn.execute(
            """
            UPDATE portfolios
            SET bg_filename = '',
                bg_mode = CASE WHEN bg_mode = 'upload' THEN 'theme' ELSE bg_mode END,
                updated_at = ?
            WHERE id = ? AND user_id = ?
            """,
            (utc_now_iso(), pid, user["id"]),
        )
        row = fetch_portfolio_row(conn, user["id"], pid)
        return row_to_portfolio_response(row)
