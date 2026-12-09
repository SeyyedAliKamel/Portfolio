import json
import secrets
import shutil
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Iterator

from .config import DB_PATH, USERS_DATA_DIR, ensure_data_dirs, get_portfolio_dir, get_user_dir


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def current_year_month() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m")


def generate_unique_user_id(conn: sqlite3.Connection) -> str:
    """Generate a random 10-character hex user ID not yet present in the database."""
    while True:
        candidate = secrets.token_hex(5)
        exists = conn.execute("SELECT 1 FROM users WHERE id = ?", (candidate,)).fetchone()
        if not exists:
            return candidate


def generate_unique_portfolio_id(conn: sqlite3.Connection) -> str:
    """Generate a random 10-character hex portfolio ID not yet present in the database."""
    while True:
        candidate = secrets.token_hex(5)
        exists = conn.execute("SELECT 1 FROM portfolios WHERE id = ?", (candidate,)).fetchone()
        if not exists:
            return candidate


@contextmanager
def get_db() -> Iterator[sqlite3.Connection]:
    ensure_data_dirs()
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    """Create tables if needed and seed sample demo portfolios on an empty database."""
    ensure_data_dirs()
    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                session_token TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS portfolios (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                portfolio_name TEXT NOT NULL DEFAULT '',
                is_primary INTEGER NOT NULL DEFAULT 0,
                full_name TEXT NOT NULL DEFAULT '',
                title TEXT NOT NULL DEFAULT '',
                bio TEXT NOT NULL DEFAULT '',
                phone TEXT NOT NULL DEFAULT '',
                email TEXT NOT NULL DEFAULT '',
                location TEXT NOT NULL DEFAULT '',
                links_json TEXT NOT NULL DEFAULT '[]',
                sections_json TEXT NOT NULL DEFAULT '[]',
                is_public INTEGER NOT NULL DEFAULT 1,
                open_to_job INTEGER NOT NULL DEFAULT 0,
                html_mode TEXT NOT NULL DEFAULT 'template',
                template_id TEXT NOT NULL DEFAULT 'brutalist-grid',
                custom_html TEXT NOT NULL DEFAULT '',
                uploaded_html_filename TEXT NOT NULL DEFAULT '',
                avatar_filename TEXT NOT NULL DEFAULT '',
                resume_filename TEXT NOT NULL DEFAULT '',
                bg_mode TEXT NOT NULL DEFAULT 'theme',
                bg_preset TEXT NOT NULL DEFAULT 'geometric-horizon',
                bg_animation TEXT NOT NULL DEFAULT 'stars',
                bg_color TEXT NOT NULL DEFAULT '',
                bg_filename TEXT NOT NULL DEFAULT '',
                views INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS portfolio_monthly_views (
                portfolio_id TEXT NOT NULL,
                year_month TEXT NOT NULL,
                views INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (portfolio_id, year_month),
                FOREIGN KEY (portfolio_id) REFERENCES portfolios (id) ON DELETE CASCADE
            );
            """
        )

        # Migrate legacy sequential integer user IDs (1, 2, 3...) to random hex IDs
        user_cols = {
            row["name"]: row["type"].upper()
            for row in conn.execute("PRAGMA table_info(users)").fetchall()
        }
        if user_cols.get("id") == "INTEGER":
            _migrate_integer_ids_to_random(conn)

        # Safe additive migrations for existing single-portfolio SQLite databases
        cols = {
            row["name"]
            for row in conn.execute("PRAGMA table_info(portfolios)").fetchall()
        }
        if "id" not in cols:
            _migrate_to_multi_portfolio(conn)
            cols = {
                row["name"]
                for row in conn.execute("PRAGMA table_info(portfolios)").fetchall()
            }

        migrations = {
            "bg_mode": "ALTER TABLE portfolios ADD COLUMN bg_mode TEXT NOT NULL DEFAULT 'theme'",
            "bg_preset": "ALTER TABLE portfolios ADD COLUMN bg_preset TEXT NOT NULL DEFAULT 'geometric-horizon'",
            "bg_animation": "ALTER TABLE portfolios ADD COLUMN bg_animation TEXT NOT NULL DEFAULT 'stars'",
            "bg_color": "ALTER TABLE portfolios ADD COLUMN bg_color TEXT NOT NULL DEFAULT ''",
            "bg_filename": "ALTER TABLE portfolios ADD COLUMN bg_filename TEXT NOT NULL DEFAULT ''",
            "portfolio_name": "ALTER TABLE portfolios ADD COLUMN portfolio_name TEXT NOT NULL DEFAULT ''",
            "is_primary": "ALTER TABLE portfolios ADD COLUMN is_primary INTEGER NOT NULL DEFAULT 0",
        }
        for col, stmt in migrations.items():
            if col not in cols:
                conn.execute(stmt)

        _seed_demo_data(conn)

        ym = current_year_month()
        existing_monthly = conn.execute(
            "SELECT COUNT(*) AS cnt FROM portfolio_monthly_views WHERE year_month = ?",
            (ym,),
        ).fetchone()["cnt"]
        if existing_monthly == 0:
            conn.execute(
                """
                INSERT OR IGNORE INTO portfolio_monthly_views (portfolio_id, year_month, views)
                SELECT id, ?, views FROM portfolios WHERE views > 0
                """,
                (ym,),
            )


def _migrate_to_multi_portfolio(conn: sqlite3.Connection) -> None:
    """Upgrade legacy single-portfolio-per-user schema to multi-portfolio schema with portfolio IDs."""
    old_portfolios = conn.execute("SELECT * FROM portfolios").fetchall()
    mv_cols = {
        row["name"]
        for row in conn.execute("PRAGMA table_info(portfolio_monthly_views)").fetchall()
    }
    old_monthly = conn.execute("SELECT * FROM portfolio_monthly_views").fetchall() if mv_cols else []

    conn.executescript(
        """
        CREATE TABLE portfolios_multi (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            portfolio_name TEXT NOT NULL DEFAULT '',
            is_primary INTEGER NOT NULL DEFAULT 0,
            full_name TEXT NOT NULL DEFAULT '',
            title TEXT NOT NULL DEFAULT '',
            bio TEXT NOT NULL DEFAULT '',
            phone TEXT NOT NULL DEFAULT '',
            email TEXT NOT NULL DEFAULT '',
            location TEXT NOT NULL DEFAULT '',
            links_json TEXT NOT NULL DEFAULT '[]',
            sections_json TEXT NOT NULL DEFAULT '[]',
            is_public INTEGER NOT NULL DEFAULT 1,
            open_to_job INTEGER NOT NULL DEFAULT 0,
            html_mode TEXT NOT NULL DEFAULT 'template',
            template_id TEXT NOT NULL DEFAULT 'brutalist-grid',
            custom_html TEXT NOT NULL DEFAULT '',
            uploaded_html_filename TEXT NOT NULL DEFAULT '',
            avatar_filename TEXT NOT NULL DEFAULT '',
            resume_filename TEXT NOT NULL DEFAULT '',
            bg_mode TEXT NOT NULL DEFAULT 'theme',
            bg_preset TEXT NOT NULL DEFAULT 'geometric-horizon',
            bg_animation TEXT NOT NULL DEFAULT 'stars',
            bg_color TEXT NOT NULL DEFAULT '',
            bg_filename TEXT NOT NULL DEFAULT '',
            views INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );
        CREATE TABLE portfolio_monthly_views_multi (
            portfolio_id TEXT NOT NULL,
            year_month TEXT NOT NULL,
            views INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (portfolio_id, year_month),
            FOREIGN KEY (portfolio_id) REFERENCES portfolios_multi (id) ON DELETE CASCADE
        );
        """
    )

    user_to_pid = {}
    used = set()
    p_cols = {r["name"] for r in conn.execute("PRAGMA table_info(portfolios)").fetchall()}
    for p in old_portfolios:
        while True:
            pid = secrets.token_hex(5)
            if pid not in used:
                used.add(pid)
                break
        uid = str(p["user_id"])
        user_to_pid[uid] = pid
        pname = p["full_name"] or "پورتفولیو اصلی"
        conn.execute(
            """
            INSERT INTO portfolios_multi (
                id, user_id, portfolio_name, is_primary,
                full_name, title, bio, phone, email, location,
                links_json, sections_json, is_public, open_to_job,
                html_mode, template_id, custom_html,
                uploaded_html_filename, avatar_filename, resume_filename,
                bg_mode, bg_preset, bg_animation, bg_color, bg_filename,
                views, created_at, updated_at
            ) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                pid,
                uid,
                pname,
                p["full_name"],
                p["title"],
                p["bio"],
                p["phone"],
                p["email"],
                p["location"],
                p["links_json"],
                p["sections_json"],
                p["is_public"],
                p["open_to_job"],
                p["html_mode"],
                p["template_id"],
                p["custom_html"],
                p["uploaded_html_filename"],
                p["avatar_filename"],
                p["resume_filename"],
                p["bg_mode"] if "bg_mode" in p_cols else "theme",
                p["bg_preset"] if "bg_preset" in p_cols else "geometric-horizon",
                p["bg_animation"] if "bg_animation" in p_cols else "stars",
                p["bg_color"] if "bg_color" in p_cols else "",
                p["bg_filename"] if "bg_filename" in p_cols else "",
                p["views"],
                p["created_at"],
                p["updated_at"],
            ),
        )

        # Move legacy flat files under users/{uid}/* into users/{uid}/portfolios/{pid}/*
        legacy_dir = get_user_dir(uid)
        dest_dir = get_portfolio_dir(uid, pid)
        for fname_col in ("avatar_filename", "resume_filename", "uploaded_html_filename", "bg_filename"):
            if fname_col in p_cols and p[fname_col]:
                src_file = legacy_dir / p[fname_col]
                dst_file = dest_dir / p[fname_col]
                if src_file.exists() and not dst_file.exists():
                    shutil.copy2(str(src_file), str(dst_file))

    for mv in old_monthly:
        uid = str(mv["user_id"]) if "user_id" in mv_cols else ""
        pid = user_to_pid.get(uid)
        if pid:
            conn.execute(
                "INSERT OR IGNORE INTO portfolio_monthly_views_multi (portfolio_id, year_month, views) VALUES (?, ?, ?)",
                (pid, mv["year_month"], mv["views"]),
            )

    conn.executescript(
        """
        DROP TABLE portfolio_monthly_views;
        DROP TABLE portfolios;
        ALTER TABLE portfolios_multi RENAME TO portfolios;
        ALTER TABLE portfolio_monthly_views_multi RENAME TO portfolio_monthly_views;
        """
    )


def _migrate_integer_ids_to_random(conn: sqlite3.Connection) -> None:
    """Convert legacy integer user IDs (1, 2, ...) to random 10-char hex IDs and move user folders."""
    old_users = conn.execute("SELECT * FROM users").fetchall()
    id_map = {}
    used = set()
    for u in old_users:
        while True:
            new_id = secrets.token_hex(5)
            if new_id not in used:
                used.add(new_id)
                id_map[str(u["id"])] = new_id
                break

    conn.executescript(
        """
        CREATE TABLE users_new (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            session_token TEXT,
            created_at TEXT NOT NULL
        );
        CREATE TABLE portfolios_new (
            user_id TEXT PRIMARY KEY,
            full_name TEXT NOT NULL DEFAULT '',
            title TEXT NOT NULL DEFAULT '',
            bio TEXT NOT NULL DEFAULT '',
            phone TEXT NOT NULL DEFAULT '',
            email TEXT NOT NULL DEFAULT '',
            location TEXT NOT NULL DEFAULT '',
            links_json TEXT NOT NULL DEFAULT '[]',
            sections_json TEXT NOT NULL DEFAULT '[]',
            is_public INTEGER NOT NULL DEFAULT 1,
            open_to_job INTEGER NOT NULL DEFAULT 0,
            html_mode TEXT NOT NULL DEFAULT 'template',
            template_id TEXT NOT NULL DEFAULT 'brutalist-grid',
            custom_html TEXT NOT NULL DEFAULT '',
            uploaded_html_filename TEXT NOT NULL DEFAULT '',
            avatar_filename TEXT NOT NULL DEFAULT '',
            resume_filename TEXT NOT NULL DEFAULT '',
            bg_mode TEXT NOT NULL DEFAULT 'theme',
            bg_preset TEXT NOT NULL DEFAULT 'geometric-horizon',
            bg_animation TEXT NOT NULL DEFAULT 'stars',
            bg_color TEXT NOT NULL DEFAULT '',
            bg_filename TEXT NOT NULL DEFAULT '',
            views INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users_new (id) ON DELETE CASCADE
        );
        CREATE TABLE portfolio_monthly_views_new (
            user_id TEXT NOT NULL,
            year_month TEXT NOT NULL,
            views INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (user_id, year_month),
            FOREIGN KEY (user_id) REFERENCES users_new (id) ON DELETE CASCADE
        );
        """
    )

    for u in old_users:
        conn.execute(
            "INSERT INTO users_new (id, username, password_hash, session_token, created_at) VALUES (?, ?, ?, ?, ?)",
            (id_map[str(u["id"])], u["username"], u["password_hash"], u["session_token"], u["created_at"]),
        )

    for p in conn.execute("SELECT * FROM portfolios").fetchall():
        new_uid = id_map.get(str(p["user_id"]), str(p["user_id"]))
        conn.execute(
            """
            INSERT INTO portfolios_new (
                user_id, full_name, title, bio, phone, email, location,
                links_json, sections_json, is_public, open_to_job,
                html_mode, template_id, custom_html,
                uploaded_html_filename, avatar_filename, resume_filename,
                bg_mode, bg_preset, bg_animation, bg_color, bg_filename,
                views, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                new_uid, p["full_name"], p["title"], p["bio"], p["phone"], p["email"], p["location"],
                p["links_json"], p["sections_json"], p["is_public"], p["open_to_job"],
                p["html_mode"], p["template_id"], p["custom_html"],
                p["uploaded_html_filename"], p["avatar_filename"], p["resume_filename"],
                p["bg_mode"], p["bg_preset"], p["bg_animation"], p["bg_color"], p["bg_filename"],
                p["views"], p["created_at"], p["updated_at"],
            ),
        )

    for mv in conn.execute("SELECT * FROM portfolio_monthly_views").fetchall():
        new_uid = id_map.get(str(mv["user_id"]), str(mv["user_id"]))
        conn.execute(
            "INSERT OR IGNORE INTO portfolio_monthly_views_new (user_id, year_month, views) VALUES (?, ?, ?)",
            (new_uid, mv["year_month"], mv["views"]),
        )

    conn.executescript(
        """
        DROP TABLE portfolio_monthly_views;
        DROP TABLE portfolios;
        DROP TABLE users;
        ALTER TABLE users_new RENAME TO users;
        ALTER TABLE portfolios_new RENAME TO portfolios;
        ALTER TABLE portfolio_monthly_views_new RENAME TO portfolio_monthly_views;
        """
    )

    for old_uid, new_uid in id_map.items():
        old_dir = USERS_DATA_DIR / old_uid
        new_dir = USERS_DATA_DIR / new_uid
        if old_dir.exists() and not new_dir.exists():
            shutil.move(str(old_dir), str(new_dir))


def _seed_demo_data(conn: sqlite3.Connection) -> None:
    from .auth import hash_password

    now = utc_now_iso()
    demo_accounts = [
        {
            "username": "parham",
            "password": "demo123",
            "full_name": "پرهام رضایی",
            "title": "توسعه‌دهنده ارشد فول‌استک و معمار سیستم",
            "bio": "طراحی سیستم‌های وب مقیاس‌پذیر با FastAPI، TypeScript و زیرساخت‌های داکر.",
            "phone": "09120001122",
            "email": "parham@example.com",
            "location": "تهران، ایران",
            "open_to_job": 1,
            "is_public": 1,
            "template_id": "brutalist-grid",
            "views": 148,
            "links": [
                {"id": "l1", "platform": "github", "label": "GitHub", "url": "https://github.com/example"},
                {"id": "l2", "platform": "linkedin", "label": "LinkedIn", "url": "https://linkedin.com/in/example"},
                {"id": "l3", "platform": "telegram", "label": "Telegram", "url": "https://t.me/example"},
            ],
            "sections": [
                {
                    "id": "s1",
                    "header": "تجربیات کاری",
                    "content_html": "<p><strong>مهندس نرم‌افزار ارشد</strong> — پیاده‌سازی میکروسرویس‌ها با <em>FastAPI</em> و <u>PostgreSQL</u>.</p><ul><li>کاهش ۴۰٪ زمان پاسخگویی API</li><li>راه‌اندازی پایپ‌لاین CI/CD با Docker</li></ul>",
                },
                {
                    "id": "s2",
                    "header": "مهارت‌های کلیدی",
                    "content_html": "<p>Python, FastAPI, React, TypeScript, Docker, Linux, SQLite/PostgreSQL</p>",
                },
            ],
        },
        {
            "username": "sara_ui",
            "password": "demo123",
            "full_name": "سارا محمدی",
            "title": "طراح محصول و رابط کاربری (UI/UX)",
            "bio": "علاقه‌مند به طراحی سیستم‌های مینیمال، تایپوگرافی فارسی و تجربه‌های وب مدرن.",
            "phone": "09123334455",
            "email": "sara@example.com",
            "location": "شیراز، ایران",
            "open_to_job": 1,
            "is_public": 1,
            "template_id": "editorial-split",
            "views": 96,
            "links": [
                {"id": "l1", "platform": "dribbble", "label": "Dribbble", "url": "https://dribbble.com/example"},
                {"id": "l2", "platform": "instagram", "label": "Instagram", "url": "https://instagram.com/example"},
                {"id": "l3", "platform": "website", "label": "Website", "url": "https://example.com"},
            ],
            "sections": [
                {
                    "id": "s1",
                    "header": "درباره من و پروژه‌ها",
                    "content_html": "<p>طراحی بیش از <strong>۲۰ محصول دیجیتال</strong> برای استارتاپ‌های فین‌تک و آموزشی با تمرکز بر <em>دسترس‌پذیری</em> و زیبایی‌شناسی بروتالیست.</p>",
                }
            ],
        },
        {
            "username": "kian_dev",
            "password": "demo123",
            "full_name": "Kian Alavi",
            "title": "DevOps & Cloud Engineer",
            "bio": "Automating cloud infrastructure, Kubernetes clusters, and resilient deployment pipelines.",
            "phone": "+98 912 555 8899",
            "email": "kian@example.com",
            "location": "Tehran / Remote",
            "open_to_job": 0,
            "is_public": 1,
            "template_id": "resume-minimal",
            "views": 64,
            "links": [
                {"id": "l1", "platform": "github", "label": "GitHub", "url": "https://github.com/example"},
                {"id": "l2", "platform": "twitter", "label": "X / Twitter", "url": "https://x.com/example"},
            ],
            "sections": [
                {
                    "id": "s1",
                    "header": "Core Stack",
                    "content_html": "<ul><li><strong>Containers:</strong> Docker, Kubernetes, Helm</li><li><strong>CI/CD:</strong> GitHub Actions, GitLab CI</li></ul>",
                }
            ],
        },
        {
            "username": "artin_ml",
            "password": "demo123",
            "full_name": "آرتین کاظمی",
            "title": "مهندس یادگیری ماشین و هوش مصنوعی",
            "bio": "توسعه مدل‌های پردازش زبان فارسی و سرویس‌های استنتاج سریع با PyTorch و FastAPI.",
            "phone": "09127778899",
            "email": "artin@example.com",
            "location": "اصفهان، ایران",
            "open_to_job": 1,
            "is_public": 1,
            "template_id": "cyber-terminal",
            "views": 42,
            "links": [
                {"id": "l1", "platform": "github", "label": "GitHub", "url": "https://github.com/example"},
                {"id": "l2", "platform": "telegram", "label": "Telegram", "url": "https://t.me/example"},
            ],
            "sections": [
                {
                    "id": "s1",
                    "header": "پروژه‌های هوش مصنوعی",
                    "content_html": "<p>طراحی مدل دسته‌بندی متون فارسی و بهینه‌سازی زمان استنتاج روی GPU.</p>",
                }
            ],
        },
        {
            "username": "nila_arch",
            "password": "demo123",
            "full_name": "نیلا فرهادی",
            "title": "توسعه‌دهنده فرانت‌اند و طراح تعاملی",
            "bio": "ساخت رابط‌های کاربری مدرن، تایپوگرافی دقیق و تجربه کاربری روان در React.",
            "phone": "09124445566",
            "email": "nila@example.com",
            "location": "تهران، ایران",
            "open_to_job": 0,
            "is_public": 1,
            "template_id": "bauhaus-pop",
            "views": 31,
            "links": [
                {"id": "l1", "platform": "linkedin", "label": "LinkedIn", "url": "https://linkedin.com/in/example"},
                {"id": "l2", "platform": "website", "label": "Website", "url": "https://example.com"},
            ],
            "sections": [
                {
                    "id": "s1",
                    "header": "رویکرد طراحی",
                    "content_html": "<p>ترکیب اصول باهاوس با سیستم‌های طراحی مدرن در وب.</p>",
                }
            ],
        },
    ]

    ym = current_year_month()
    for item in demo_accounts:
        exists = conn.execute(
            "SELECT id FROM users WHERE LOWER(username) = LOWER(?)",
            (item["username"],),
        ).fetchone()
        if exists:
            continue
        user_id = generate_unique_user_id(conn)
        portfolio_id = generate_unique_portfolio_id(conn)
        conn.execute(
            "INSERT INTO users (id, username, password_hash, session_token, created_at) VALUES (?, ?, ?, NULL, ?)",
            (user_id, item["username"], hash_password(item["password"]), now),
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
            ) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'template', ?, '', '', '', '', ?, ?, ?)
            """,
            (
                portfolio_id,
                user_id,
                item["full_name"],
                item["full_name"],
                item["title"],
                item["bio"],
                item["phone"],
                item["email"],
                item["location"],
                json.dumps(item["links"], ensure_ascii=False),
                json.dumps(item["sections"], ensure_ascii=False),
                item["is_public"],
                item["open_to_job"],
                item["template_id"],
                item["views"],
                now,
                now,
            ),
        )
        conn.execute(
            "INSERT OR IGNORE INTO portfolio_monthly_views (portfolio_id, year_month, views) VALUES (?, ?, ?)",
            (portfolio_id, ym, item["views"]),
        )
