import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = Path(os.environ.get("DATA_DIR", str(BASE_DIR / "data"))).resolve()
USERS_DATA_DIR = DATA_DIR / "users"
DB_PATH = DATA_DIR / "portfolio.db"

MAX_RESUME_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_AVATAR_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_HTML_BYTES = 2 * 1024 * 1024    # 2 MB


def ensure_data_dirs() -> None:
    """Ensure the root data directory and per-user upload root exist."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    USERS_DATA_DIR.mkdir(parents=True, exist_ok=True)


def get_user_dir(user_id: int) -> Path:
    """Return and create the storage directory for a specific user."""
    ensure_data_dirs()
    user_dir = USERS_DATA_DIR / str(user_id)
    user_dir.mkdir(parents=True, exist_ok=True)
    return user_dir
