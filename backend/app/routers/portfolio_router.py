import json
from pathlib import Path
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from ..auth import get_current_user
from ..background_engine import BG_ANIMATIONS, get_presets_catalog
from ..config import MAX_AVATAR_BYTES, MAX_HTML_BYTES, MAX_RESUME_BYTES, get_user_dir
from ..database import get_db, utc_now_iso
from ..models import PortfolioResponse, PortfolioUpdate
from ..templates_engine import TEMPLATES_CATALOG, render_portfolio_html

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])

ALLOWED_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}


def _row_to_portfolio_response(row) -> PortfolioResponse:
    user_id = row["user_id"]
    has_avatar = bool(row["avatar_filename"])
    has_resume = bool(row["resume_filename"])
    has_uploaded_html = bool(row["uploaded_html_filename"])
    has_bg_image = bool(row["bg_filename"])
    return PortfolioResponse(
        user_id=user_id,
        username=row["username"],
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
        background_url=f"/users/{user_id}/background" if has_bg_image else None,
        has_uploaded_html=has_uploaded_html,
        has_avatar=has_avatar,
        has_resume=has_resume,
        resume_filename=row["resume_filename"],
        views=row["views"],
        portfolio_url=f"/users/{user_id}/portfolio",
        resume_url=f"/users/{user_id}/resume" if has_resume else None,
        avatar_url=f"/users/{user_id}/avatar" if has_avatar else None,
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )


def _fetch_portfolio_row(conn, user_id: int):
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
    return row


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
def get_my_portfolio(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        row = _fetch_portfolio_row(conn, user["id"])
        return _row_to_portfolio_response(row)


@router.put("/me", response_model=PortfolioResponse)
def update_my_portfolio(payload: PortfolioUpdate, user: dict = Depends(get_current_user)):
    now = utc_now_iso()
    links_json = json.dumps([item.model_dump() for item in payload.links], ensure_ascii=False)
    sections_json = json.dumps([item.model_dump() for item in payload.sections], ensure_ascii=False)

    with get_db() as conn:
        conn.execute(
            """
            UPDATE portfolios
            SET full_name = ?,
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
            WHERE user_id = ?
            """,
            (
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
                user["id"],
            ),
        )
        row = _fetch_portfolio_row(conn, user["id"])
        return _row_to_portfolio_response(row)


@router.post("/preview")
def preview_portfolio(payload: PortfolioUpdate, user: dict = Depends(get_current_user)):
    with get_db() as conn:
        row = _fetch_portfolio_row(conn, user["id"])
        uploaded_html = ""
        if row["uploaded_html_filename"]:
            uploaded_path = get_user_dir(user["id"]) / row["uploaded_html_filename"]
            if uploaded_path.exists():
                uploaded_html = uploaded_path.read_text(encoding="utf-8", errors="replace")

        data = {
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
async def upload_resume(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    filename = file.filename or "resume.pdf"
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed for resume")

    content = await file.read()
    if len(content) > MAX_RESUME_BYTES:
        raise HTTPException(status_code=413, detail="Resume PDF must be 5 MB or smaller")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    user_dir = get_user_dir(user["id"])
    dest = user_dir / "resume.pdf"
    dest.write_bytes(content)

    with get_db() as conn:
        conn.execute(
            "UPDATE portfolios SET resume_filename = ?, updated_at = ? WHERE user_id = ?",
            ("resume.pdf", utc_now_iso(), user["id"]),
        )
        row = _fetch_portfolio_row(conn, user["id"])
        return _row_to_portfolio_response(row)


@router.delete("/resume", response_model=PortfolioResponse)
def delete_resume(user: dict = Depends(get_current_user)):
    user_dir = get_user_dir(user["id"])
    dest = user_dir / "resume.pdf"
    if dest.exists():
        dest.unlink()
    with get_db() as conn:
        conn.execute(
            "UPDATE portfolios SET resume_filename = '', updated_at = ? WHERE user_id = ?",
            (utc_now_iso(), user["id"]),
        )
        row = _fetch_portfolio_row(conn, user["id"])
        return _row_to_portfolio_response(row)


@router.post("/upload-avatar", response_model=PortfolioResponse)
async def upload_avatar(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(status_code=400, detail="Allowed image formats: PNG, JPG, JPEG, WEBP, GIF")

    content = await file.read()
    if len(content) > MAX_AVATAR_BYTES:
        raise HTTPException(status_code=413, detail="Avatar image must be 5 MB or smaller")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded image is empty")

    user_dir = get_user_dir(user["id"])
    for old_ext in ALLOWED_IMAGE_EXTS:
        old_file = user_dir / f"avatar{old_ext}"
        if old_file.exists():
            old_file.unlink()

    saved_name = f"avatar{ext}"
    (user_dir / saved_name).write_bytes(content)

    with get_db() as conn:
        conn.execute(
            "UPDATE portfolios SET avatar_filename = ?, updated_at = ? WHERE user_id = ?",
            (saved_name, utc_now_iso(), user["id"]),
        )
        row = _fetch_portfolio_row(conn, user["id"])
        return _row_to_portfolio_response(row)


@router.post("/upload-html")
async def upload_html(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in {".html", ".htm"}:
        raise HTTPException(status_code=400, detail="Only .html or .htm files are allowed")

    content = await file.read()
    if len(content) > MAX_HTML_BYTES:
        raise HTTPException(status_code=413, detail="HTML file must be 2 MB or smaller")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded HTML file is empty")

    user_dir = get_user_dir(user["id"])
    saved_name = "custom.html"
    (user_dir / saved_name).write_bytes(content)
    decoded_html = content.decode("utf-8", errors="replace")

    with get_db() as conn:
        conn.execute(
            """
            UPDATE portfolios
            SET uploaded_html_filename = ?,
                html_mode = 'upload',
                updated_at = ?
            WHERE user_id = ?
            """,
            (saved_name, utc_now_iso(), user["id"]),
        )
        row = _fetch_portfolio_row(conn, user["id"])
        return {
            "portfolio": _row_to_portfolio_response(row),
            "uploaded_html": decoded_html,
        }


@router.post("/upload-background", response_model=PortfolioResponse)
async def upload_background(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(status_code=400, detail="Allowed image formats: PNG, JPG, JPEG, WEBP, GIF")

    content = await file.read()
    if len(content) > MAX_AVATAR_BYTES:
        raise HTTPException(status_code=413, detail="Background image must be 5 MB or smaller")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded image is empty")

    user_dir = get_user_dir(user["id"])
    for old_ext in ALLOWED_IMAGE_EXTS:
        old_file = user_dir / f"background{old_ext}"
        if old_file.exists():
            old_file.unlink()

    saved_name = f"background{ext}"
    (user_dir / saved_name).write_bytes(content)

    with get_db() as conn:
        conn.execute(
            """
            UPDATE portfolios
            SET bg_filename = ?,
                bg_mode = 'upload',
                updated_at = ?
            WHERE user_id = ?
            """,
            (saved_name, utc_now_iso(), user["id"]),
        )
        row = _fetch_portfolio_row(conn, user["id"])
        return _row_to_portfolio_response(row)


@router.delete("/background", response_model=PortfolioResponse)
def delete_background(user: dict = Depends(get_current_user)):
    user_dir = get_user_dir(user["id"])
    for old_ext in ALLOWED_IMAGE_EXTS:
        old_file = user_dir / f"background{old_ext}"
        if old_file.exists():
            old_file.unlink()
    with get_db() as conn:
        conn.execute(
            """
            UPDATE portfolios
            SET bg_filename = '',
                bg_mode = CASE WHEN bg_mode = 'upload' THEN 'theme' ELSE bg_mode END,
                updated_at = ?
            WHERE user_id = ?
            """,
            (utc_now_iso(), user["id"]),
        )
        row = _fetch_portfolio_row(conn, user["id"])
        return _row_to_portfolio_response(row)
