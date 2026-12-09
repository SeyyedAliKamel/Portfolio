from fastapi import APIRouter, Depends, HTTPException, Response, status

from ..auth import (
    SESSION_COOKIE_NAME,
    generate_session_token,
    get_current_user,
    hash_password,
    verify_password,
)
from ..database import generate_unique_portfolio_id, generate_unique_user_id, get_db, utc_now_iso
from ..models import AuthRequest, UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(payload: AuthRequest, response: Response):
    username = payload.username.strip()
    if not username:
        raise HTTPException(status_code=400, detail="Username is required")

    now = utc_now_iso()
    token = generate_session_token()
    pw_hash = hash_password(payload.password)

    with get_db() as conn:
        existing = conn.execute("SELECT id FROM users WHERE LOWER(username) = LOWER(?)", (username,)).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="Username already exists")

        user_id = generate_unique_user_id(conn)
        portfolio_id = generate_unique_portfolio_id(conn)
        conn.execute(
            "INSERT INTO users (id, username, password_hash, session_token, created_at) VALUES (?, ?, ?, ?, ?)",
            (user_id, username, pw_hash, token, now),
        )

        conn.execute(
            """
            INSERT INTO portfolios (
                id, user_id, portfolio_name, is_primary,
                full_name, title, bio, phone, email, location,
                links_json, sections_json, is_public, open_to_job,
                html_mode, template_id, custom_html,
                uploaded_html_filename, avatar_filename, resume_filename,
                views, created_at, updated_at
            ) VALUES (?, ?, ?, 1, ?, '', '', '', '', '', '[]', '[]', 1, 0, 'template', 'brutalist-grid', '', '', '', '', 0, ?, ?)
            """,
            (portfolio_id, user_id, username, username, now, now),
        )

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=60 * 60 * 24 * 7,
    )
    return UserResponse(id=user_id, username=username)


@router.post("/login", response_model=UserResponse)
def login(payload: AuthRequest, response: Response):
    username = payload.username.strip()
    with get_db() as conn:
        user = conn.execute(
            "SELECT id, username, password_hash FROM users WHERE LOWER(username) = LOWER(?)",
            (username,),
        ).fetchone()
        if not user or not verify_password(payload.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid username or password")

        token = generate_session_token()
        conn.execute("UPDATE users SET session_token = ? WHERE id = ?", (token, user["id"]))

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=60 * 60 * 24 * 7,
    )
    return UserResponse(id=user["id"], username=user["username"])


@router.post("/logout")
def logout(response: Response, user: dict = Depends(get_current_user)):
    with get_db() as conn:
        conn.execute("UPDATE users SET session_token = NULL WHERE id = ?", (user["id"],))
    response.delete_cookie(SESSION_COOKIE_NAME)
    return {"ok": True}


@router.get("/me", response_model=UserResponse)
def me(user: dict = Depends(get_current_user)):
    return UserResponse(id=user["id"], username=user["username"])
