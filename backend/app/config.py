import os
import re
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
ROOT_DIR = BASE_DIR.parent


def _load_dotenv_files() -> None:
    """Load simple KEY=VALUE pairs from local .env files without overwriting existing env vars."""
    for env_path in (ROOT_DIR / ".env", BASE_DIR / ".env"):
        if not env_path.exists():
            continue
        for raw_line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val


_load_dotenv_files()

DATA_DIR = Path(os.environ.get("DATA_DIR", str(BASE_DIR / "data"))).resolve()
USERS_DATA_DIR = DATA_DIR / "users"
DB_PATH = DATA_DIR / "portfolio.db"

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"


def get_gemini_api_key() -> str:
    return os.environ.get("GEMINI_API_KEY", "").strip()


def get_gemini_model() -> str:
    return os.environ.get("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL

MAX_RESUME_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_AVATAR_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_HTML_BYTES = 2 * 1024 * 1024    # 2 MB
MAX_BACKUP_BYTES = 25 * 1024 * 1024  # 25 MB
SAFE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{4,64}$")
SAFE_USER_ID_RE = SAFE_ID_RE


def ensure_data_dirs() -> None:
    """Ensure the root data directory and per-user upload root exist."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    USERS_DATA_DIR.mkdir(parents=True, exist_ok=True)


def get_user_dir(user_id: str) -> Path:
    """Return and create the storage directory for a specific user."""
    uid = str(user_id)
    if not SAFE_ID_RE.match(uid):
        raise ValueError("Invalid user ID")
    ensure_data_dirs()
    user_dir = USERS_DATA_DIR / uid
    user_dir.mkdir(parents=True, exist_ok=True)
    return user_dir


def get_portfolio_dir(user_id: str, portfolio_id: str) -> Path:
    """Return and create the storage directory for a specific portfolio belonging to a user."""
    pid = str(portfolio_id)
    if not SAFE_ID_RE.match(pid):
        raise ValueError("Invalid portfolio ID")
    user_dir = get_user_dir(user_id)
    p_dir = user_dir / "portfolios" / pid
    p_dir.mkdir(parents=True, exist_ok=True)
    return p_dir
