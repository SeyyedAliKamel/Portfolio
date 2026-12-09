# Portfolio Builder (Demo Platform)

A bilingual (**Persian default RTL** + **English LTR**) modern semi-brutalist portfolio builder and discovery platform built with **FastAPI (Python)**, **React + TypeScript + Tailwind CSS**, and **Docker**.

## Features
- **Semi-Brutalist Monochrome UI:** Sharp `0px` edges, high-contrast **Black/White (Dark)** default theme with a **White/Black (Light)** toggle, and **FA / EN** language toggle.
- **Temporary Demo Auth:** Quick username & password registration and login.
- **Structured Portfolio Form + Rich Text Editor:**
  - Basic fields (name, title, bio, phone, email, location, avatar image).
  - Dynamic **Social/Contact Links with Icons** (GitHub, LinkedIn, Telegram, X/Twitter, Instagram, YouTube, Dribbble, Website, Email).
  - **"Add new text"** button adding unlimited custom sections with editable headers and a **TipTap Rich Text Editor**.
- **PDF Resume Upload:** Up to **5 MB**, served directly at `/users/{userId}/resume`.
- **3 HTML Presentation Modes:**
  1. **Pre-existing HTML Templates** (`brutalist-grid`, `resume-minimal`, `editorial-split`) populated automatically from form data.
  2. **Customize HTML** via built-in CodeMirror editor with template placeholders (`{{name}}`, `{{links_html}}`, `{{sections_html}}`, etc.) and live preview.
  3. **Upload `.html` File** directly.
- **Direct User Routes:** `*domain*/users/{userId}/portfolio`, `/users/{userId}/resume`, `/users/{userId}/avatar`.
- **Visibility & Discovery:** Public vs Private toggle (private portfolios only open via direct link and are excluded from search/discovery), **Most Visited**, **Currently Open to Job**, **Recently Added**, and **Search**.
- **Single Data Folder:** All SQLite data (`data/portfolio.db`) and uploaded files (`data/users/{userId}/`) live inside `./data`.

## Quick Start (Docker)
```bash
docker compose up --build
```
- Frontend & Full Platform: `http://localhost:3000`
- Backend API & Docs: `http://localhost:8000/docs`
- Demo seeded account: `parham` / `demo123`
