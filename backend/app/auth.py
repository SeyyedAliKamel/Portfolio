import hashlib
import hmac
import secrets
from typing import Optional
from fastapi import Cookie, Depends, Header, HTTPException, status

from .database import get_db

SESSION_COOKIE_NAME = "portfolio_session"


def hash_password(password: str) -> str:
    """Hash a password using PBKDF2-HMAC-SHA256 with a random salt."""
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return f"{salt}${digest.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a plaintext password against a stored PBKDF2 hash."""
    try:
        salt, expected_hex = stored_hash.split("$", 1)
    except ValueError:
        return False
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return hmac.compare_digest(digest.hex(), expected_hex)


def generate_session_token() -> str:
    return secrets.token_urlsafe(32)


def _extract_token(
    session_cookie: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE_NAME),
    authorization: Optional[str] = Header(default=None),
) -> Optional[str]:
    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:].strip()
    return session_cookie


def get_optional_user(token: Optional[str] = Depends(_extract_token)) -> Optional[dict]:
    if not token:
        return None
    with get_db() as conn:
        row = conn.execute(
            "SELECT id, username, created_at FROM users WHERE session_token = ?",
            (token,),
        ).fetchone()
        return dict(row) if row else None


def get_current_user(user: Optional[dict] = Depends(get_optional_user)) -> dict:
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )
    return user
