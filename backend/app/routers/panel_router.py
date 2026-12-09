import io
import json
import shutil
import zipfile
from pathlib import Path
from typing import Any, Dict, List
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from ..auth import get_current_user
from ..config import MAX_BACKUP_BYTES, get_portfolio_dir
from ..database import generate_unique_portfolio_id, get_db, utc_now_iso
from ..models import (
    PanelOverviewResponse,
    PortfolioCreateRequest,
    PortfolioResponse,
    UserResponse,
)
from ..templates_engine import TEMPLATES_CATALOG, render_portfolio_html
from .portfolio_router import (
    fetch_portfolio_row,
    resolve_portfolio_asset,
    row_to_portfolio_response,
)

router = APIRouter(prefix="/api/panel", tags=["panel"])

VALID_TEMPLATE_IDS = {t["id"] for t in TEMPLATES_CATALOG}


def _row_to_manifest(row) -> Dict[str, Any]:
    return {
        "schema_version": 1,
        "source_portfolio_id": row["id"],
        "portfolio_name": row["portfolio_name"] or "",
        "full_name": row["full_name"] or "",
        "title": row["title"] or "",
        "bio": row["bio"] or "",
        "phone": row["phone"] or "",
        "email": row["email"] or "",
        "location": row["location"] or "",
        "links": json.loads(row["links_json"] or "[]"),
        "sections": json.loads(row["sections_json"] or "[]"),
        "is_public": bool(row["is_public"]),
        "open_to_job": bool(row["open_to_job"]),
        "html_mode": row["html_mode"] or "template",
        "template_id": row["template_id"] or "brutalist-grid",
        "custom_html": row["custom_html"] or "",
        "uploaded_html_filename": row["uploaded_html_filename"] or "",
        "avatar_filename": row["avatar_filename"] or "",
        "resume_filename": row["resume_filename"] or "",
        "bg_mode": row["bg_mode"] or "theme",
        "bg_preset": row["bg_preset"] or "geometric-horizon",
        "bg_animation": row["bg_animation"] or "stars",
        "bg_color": row["bg_color"] or "",
        "bg_filename": row["bg_filename"] or "",
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def _render_row_html(row) -> str:
    portfolio = dict(row)
    uploaded_html = ""
    if portfolio.get("html_mode") == "upload" and portfolio.get("uploaded_html_filename"):
        uploaded_path = resolve_portfolio_asset(
            portfolio["user_id"], portfolio["id"], portfolio["uploaded_html_filename"]
        )
        if uploaded_path:
            uploaded_html = uploaded_path.read_text(encoding="utf-8", errors="replace")
    portfolio["links"] = portfolio.pop("links_json", "[]")
    portfolio["sections"] = portfolio.pop("sections_json", "[]")
    return render_portfolio_html(portfolio, raw_override_html=uploaded_html)


def _write_portfolio_to_zip(zf: zipfile.ZipFile, row, prefix: str = "") -> None:
    manifest = _row_to_manifest(row)
    zf.writestr(f"{prefix}manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2))
    zf.writestr(f"{prefix}portfolio-standalone.html", _render_row_html(row))

    for col in ("avatar_filename", "resume_filename", "uploaded_html_filename", "bg_filename"):
        fname = row[col]
        if not fname:
            continue
        asset_path = resolve_portfolio_asset(row["user_id"], row["id"], fname)
        if asset_path and asset_path.exists():
            zf.write(str(asset_path), arcname=f"{prefix}assets/{Path(fname).name}")


def _insert_restored_portfolio(
    conn,
    user_id: str,
    username: str,
    manifest: Dict[str, Any],
    assets: Dict[str, bytes],
) -> str:
    pid = generate_unique_portfolio_id(conn)
    now = utc_now_iso()
    template_id = manifest.get("template_id") or "brutalist-grid"
    if template_id not in VALID_TEMPLATE_IDS:
        template_id = "brutalist-grid"

    html_mode = manifest.get("html_mode") or "template"
    if html_mode not in {"template", "custom", "upload"}:
        html_mode = "template"

    bg_mode = manifest.get("bg_mode") or "theme"
    if bg_mode not in {"theme", "preset", "upload", "animation"}:
        bg_mode = "theme"

    base_name = str(manifest.get("portfolio_name") or manifest.get("full_name") or username).strip()
    restored_name = f"{base_name} (بازیابی)" if base_name else "Restored Portfolio"

    p_dir = get_portfolio_dir(user_id, pid)
    saved_cols: Dict[str, str] = {}
    for col in ("avatar_filename", "resume_filename", "uploaded_html_filename", "bg_filename"):
        orig_name = Path(str(manifest.get(col) or "")).name
        if orig_name and orig_name in assets and assets[orig_name]:
            (p_dir / orig_name).write_bytes(assets[orig_name])
            saved_cols[col] = orig_name
        else:
            saved_cols[col] = ""

    links_json = json.dumps(manifest.get("links") or [], ensure_ascii=False)
    sections_json = json.dumps(manifest.get("sections") or [], ensure_ascii=False)

    conn.execute(
        """
        INSERT INTO portfolios (
            id, user_id, portfolio_name, is_primary,
            full_name, title, bio, phone, email, location,
            links_json, sections_json, is_public, open_to_job,
            html_mode, template_id, custom_html,
            uploaded_html_filename, avatar_filename, resume_filename,
            bg_mode, bg_preset, bg_animation, bg_color, bg_filename,
            views, created_at, updated_at
        ) VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
        """,
        (
            pid,
            user_id,
            restored_name,
            str(manifest.get("full_name") or ""),
            str(manifest.get("title") or ""),
            str(manifest.get("bio") or ""),
            str(manifest.get("phone") or ""),
            str(manifest.get("email") or ""),
            str(manifest.get("location") or ""),
            links_json,
            sections_json,
            1 if manifest.get("is_public", True) else 0,
            1 if manifest.get("open_to_job", False) else 0,
            html_mode,
            template_id,
            str(manifest.get("custom_html") or ""),
            saved_cols["uploaded_html_filename"],
            saved_cols["avatar_filename"],
            saved_cols["resume_filename"],
            bg_mode,
            str(manifest.get("bg_preset") or "geometric-horizon"),
            str(manifest.get("bg_animation") or "stars"),
            str(manifest.get("bg_color") or ""),
            saved_cols["bg_filename"],
            now,
            now,
        ),
    )
    return pid


@router.get("/portfolios", response_model=PanelOverviewResponse)
def list_panel_portfolios(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT p.*, u.username
            FROM portfolios p
            JOIN users u ON u.id = p.user_id
            WHERE p.user_id = ?
            ORDER BY p.is_primary DESC, p.updated_at DESC
            """,
            (user["id"],),
        ).fetchall()

    items = [row_to_portfolio_response(r) for r in rows]
    return PanelOverviewResponse(
        user=UserResponse(id=user["id"], username=user["username"]),
        total_count=len(items),
        public_count=sum(1 for i in items if i.is_public),
        total_views=sum(i.views for i in items),
        portfolios=items,
    )


@router.post("/portfolios", response_model=PortfolioResponse, status_code=201)
def create_panel_portfolio(
    payload: PortfolioCreateRequest,
    user: dict = Depends(get_current_user),
):
    now = utc_now_iso()
    with get_db() as conn:
        existing_count = conn.execute(
            "SELECT COUNT(*) AS cnt FROM portfolios WHERE user_id = ?",
            (user["id"],),
        ).fetchone()["cnt"]
        pid = generate_unique_portfolio_id(conn)
        default_name = (payload.portfolio_name or "").strip() or f"پورتفولیو {existing_count + 1}"
        is_primary = 1 if existing_count == 0 else 0

        conn.execute(
            """
            INSERT INTO portfolios (
                id, user_id, portfolio_name, is_primary,
                full_name, title, bio, phone, email, location,
                links_json, sections_json, is_public, open_to_job,
                html_mode, template_id, custom_html,
                uploaded_html_filename, avatar_filename, resume_filename,
                views, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, '', '', '', '', '', '[]', '[]', 1, 0, 'template', ?, '', '', '', '', 0, ?, ?)
            """,
            (
                pid,
                user["id"],
                default_name,
                is_primary,
                default_name,
                payload.template_id,
                now,
                now,
            ),
        )
        row = fetch_portfolio_row(conn, user["id"], pid)
        return row_to_portfolio_response(row)


@router.post("/portfolios/{portfolio_id}/duplicate", response_model=PortfolioResponse, status_code=201)
def duplicate_panel_portfolio(portfolio_id: str, user: dict = Depends(get_current_user)):
    now = utc_now_iso()
    with get_db() as conn:
        src = fetch_portfolio_row(conn, user["id"], portfolio_id)
        new_pid = generate_unique_portfolio_id(conn)
        base_name = (src["portfolio_name"] or src["full_name"] or user["username"]).strip()
        copy_name = f"{base_name} (کپی)"

        conn.execute(
            """
            INSERT INTO portfolios (
                id, user_id, portfolio_name, is_primary,
                full_name, title, bio, phone, email, location,
                links_json, sections_json, is_public, open_to_job,
                html_mode, template_id, custom_html,
                uploaded_html_filename, avatar_filename, resume_filename,
                bg_mode, bg_preset, bg_animation, bg_color, bg_filename,
                views, created_at, updated_at
            ) VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
            """,
            (
                new_pid,
                user["id"],
                copy_name,
                src["full_name"],
                src["title"],
                src["bio"],
                src["phone"],
                src["email"],
                src["location"],
                src["links_json"],
                src["sections_json"],
                src["is_public"],
                src["open_to_job"],
                src["html_mode"],
                src["template_id"],
                src["custom_html"],
                src["uploaded_html_filename"],
                src["avatar_filename"],
                src["resume_filename"],
                src["bg_mode"],
                src["bg_preset"],
                src["bg_animation"],
                src["bg_color"],
                src["bg_filename"],
                now,
                now,
            ),
        )

        dest_dir = get_portfolio_dir(user["id"], new_pid)
        for col in ("avatar_filename", "resume_filename", "uploaded_html_filename", "bg_filename"):
            fname = src[col]
            if fname:
                asset_path = resolve_portfolio_asset(user["id"], src["id"], fname)
                if asset_path and asset_path.exists():
                    shutil.copy2(str(asset_path), str(dest_dir / Path(fname).name))

        row = fetch_portfolio_row(conn, user["id"], new_pid)
        return row_to_portfolio_response(row)


@router.post("/portfolios/{portfolio_id}/set-primary", response_model=PortfolioResponse)
def set_primary_portfolio(portfolio_id: str, user: dict = Depends(get_current_user)):
    now = utc_now_iso()
    with get_db() as conn:
        target = fetch_portfolio_row(conn, user["id"], portfolio_id)
        conn.execute("UPDATE portfolios SET is_primary = 0 WHERE user_id = ?", (user["id"],))
        conn.execute(
            "UPDATE portfolios SET is_primary = 1, updated_at = ? WHERE id = ? AND user_id = ?",
            (now, target["id"], user["id"]),
        )
        row = fetch_portfolio_row(conn, user["id"], target["id"])
        return row_to_portfolio_response(row)


@router.delete("/portfolios/{portfolio_id}")
def delete_panel_portfolio(portfolio_id: str, user: dict = Depends(get_current_user)):
    with get_db() as conn:
        count = conn.execute(
            "SELECT COUNT(*) AS cnt FROM portfolios WHERE user_id = ?",
            (user["id"],),
        ).fetchone()["cnt"]
        if count <= 1:
            raise HTTPException(
                status_code=400,
                detail="Cannot delete your only remaining portfolio",
            )

        target = fetch_portfolio_row(conn, user["id"], portfolio_id)
        was_primary = bool(target["is_primary"])
        conn.execute("DELETE FROM portfolio_monthly_views WHERE portfolio_id = ?", (target["id"],))
        conn.execute("DELETE FROM portfolios WHERE id = ? AND user_id = ?", (target["id"], user["id"]))

        if was_primary:
            replacement = conn.execute(
                "SELECT id FROM portfolios WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1",
                (user["id"],),
            ).fetchone()
            if replacement:
                conn.execute("UPDATE portfolios SET is_primary = 1 WHERE id = ?", (replacement["id"],))

    p_dir = get_portfolio_dir(user["id"], portfolio_id)
    if p_dir.exists():
        shutil.rmtree(p_dir, ignore_errors=True)

    return {"ok": True, "deleted_id": portfolio_id}


@router.get("/portfolios/{portfolio_id}/export-html")
def export_portfolio_html(portfolio_id: str, user: dict = Depends(get_current_user)):
    """Return rendered HTML for client-side PNG/PDF generation without incrementing view count."""
    with get_db() as conn:
        row = fetch_portfolio_row(conn, user["id"], portfolio_id)
        html_doc = _render_row_html(row)
        slug = (row["portfolio_name"] or row["full_name"] or row["id"]).strip().replace(" ", "-")
        return {"html": html_doc, "filename": f"portfolio-{row['id']}", "title": slug}


@router.get("/portfolios/{portfolio_id}/backup")
def download_portfolio_backup(portfolio_id: str, user: dict = Depends(get_current_user)):
    with get_db() as conn:
        row = fetch_portfolio_row(conn, user["id"], portfolio_id)
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            _write_portfolio_to_zip(zf, row, prefix="")
        buf.seek(0)

    filename = f"portfolio-backup-{portfolio_id}.zip"
    return StreamingResponse(
        buf,
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/backup-all")
def download_all_portfolios_backup(user: dict = Depends(get_current_user)):
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT p.*, u.username
            FROM portfolios p
            JOIN users u ON u.id = p.user_id
            WHERE p.user_id = ?
            ORDER BY p.is_primary DESC, p.created_at ASC
            """,
            (user["id"],),
        ).fetchall()

        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            panel_meta = {
                "schema_version": 1,
                "exported_at": utc_now_iso(),
                "username": user["username"],
                "portfolio_ids": [r["id"] for r in rows],
            }
            zf.writestr("panel-manifest.json", json.dumps(panel_meta, ensure_ascii=False, indent=2))
            for r in rows:
                _write_portfolio_to_zip(zf, r, prefix=f"portfolios/{r['id']}/")
        buf.seek(0)

    safe_user = "".join(ch if ch.isalnum() or ch in ("-", "_") else "_" for ch in user["username"])
    filename = f"portfolios-full-backup-{safe_user}.zip"
    return StreamingResponse(
        buf,
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post("/restore")
async def restore_backup(
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user),
):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Backup file is empty")
    if len(content) > MAX_BACKUP_BYTES:
        raise HTTPException(status_code=413, detail="Backup file exceeds 25 MB limit")

    fname = (file.filename or "").lower()
    entries: List[tuple[Dict[str, Any], Dict[str, bytes]]] = []

    if fname.endswith(".json"):
        try:
            manifest = json.loads(content.decode("utf-8"))
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid JSON backup file")
        if not isinstance(manifest, dict):
            raise HTTPException(status_code=400, detail="Invalid manifest format")
        entries.append((manifest, {}))
    elif fname.endswith(".zip"):
        try:
            zf = zipfile.ZipFile(io.BytesIO(content))
        except zipfile.BadZipFile:
            raise HTTPException(status_code=400, detail="Invalid ZIP backup archive")

        with zf:
            names = set(zf.namelist())
            if "manifest.json" in names:
                manifest = json.loads(zf.read("manifest.json").decode("utf-8"))
                assets: Dict[str, bytes] = {}
                for item in names:
                    if item.startswith("assets/") and not item.endswith("/"):
                        assets[Path(item).name] = zf.read(item)
                entries.append((manifest, assets))
            else:
                manifest_paths = sorted(n for n in names if n.endswith("/manifest.json"))
                if not manifest_paths:
                    raise HTTPException(status_code=400, detail="No portfolio manifest found inside ZIP archive")
                for m_path in manifest_paths:
                    prefix = m_path[: -len("manifest.json")]
                    manifest = json.loads(zf.read(m_path).decode("utf-8"))
                    assets = {}
                    asset_prefix = f"{prefix}assets/"
                    for item in names:
                        if item.startswith(asset_prefix) and not item.endswith("/"):
                            assets[Path(item).name] = zf.read(item)
                    entries.append((manifest, assets))
    else:
        raise HTTPException(status_code=400, detail="Upload a .zip or .json backup file")

    restored_ids: List[str] = []
    with get_db() as conn:
        for manifest, assets in entries:
            new_pid = _insert_restored_portfolio(conn, user["id"], user["username"], manifest, assets)
            restored_ids.append(new_pid)

        restored_items: List[PortfolioResponse] = [
            row_to_portfolio_response(fetch_portfolio_row(conn, user["id"], pid))
            for pid in restored_ids
        ]

    return {"restored": restored_items, "count": len(restored_items)}
