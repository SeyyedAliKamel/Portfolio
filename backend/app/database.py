import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Iterator

from .config import DB_PATH, ensure_data_dirs


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


@contextmanager
def get_db() -> Iterator[sqlite3.Connection]:
    ensure_data_dirs()
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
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
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                session_token TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS portfolios (
                user_id INTEGER PRIMARY KEY,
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
                views INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            );
            """
        )

        count = conn.execute("SELECT COUNT(*) AS cnt FROM users").fetchone()["cnt"]
        if count == 0:
            _seed_demo_data(conn)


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
    ]

    for item in demo_accounts:
        cur = conn.execute(
            "INSERT INTO users (username, password_hash, session_token, created_at) VALUES (?, ?, NULL, ?)",
            (item["username"], hash_password(item["password"]), now),
        )
        user_id = cur.lastrowid
        conn.execute(
            """
            INSERT INTO portfolios (
                user_id, full_name, title, bio, phone, email, location,
                links_json, sections_json, is_public, open_to_job,
                html_mode, template_id, custom_html,
                uploaded_html_filename, avatar_filename, resume_filename,
                views, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'template', ?, '', '', '', '', ?, ?, ?)
            """,
            (
                user_id,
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
