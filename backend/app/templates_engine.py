import html
import json
from typing import Any, Dict, List

from .background_engine import inject_portfolio_background

PLATFORM_ICONS: Dict[str, str] = {
    "github": '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.17c-3.2.7-3.88-1.36-3.88-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.02 11.02 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.18c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
    "linkedin": '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.64h.05c.53-1 1.82-2.06 3.75-2.06 4.01 0 4.75 2.64 4.75 6.08V21h-4v-5.6c0-1.34-.03-3.06-1.87-3.06-1.87 0-2.16 1.46-2.16 2.96V21h-4V9Z"/></svg>',
    "telegram": '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M21.94 4.66c.29-1.21-.44-1.69-1.56-1.27L2.63 10.24c-1.18.47-1.17 1.13-.21 1.43l4.55 1.42 10.55-6.65c.5-.31.95-.14.58.19l-8.55 7.72-.33 4.72c.48 0 .69-.22.96-.48l2.31-2.24 4.81 3.55c.89.49 1.52.24 1.74-.82l3.3-15.42Z"/></svg>',
    "twitter": '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M18.24 2h3.3l-7.21 8.24L22.8 22h-6.63l-5.2-6.79L5.03 22H1.72l7.71-8.81L1.2 2h6.8l4.7 6.21L18.24 2Zm-1.16 18h1.83L6.99 3.9H5.03L17.08 20Z"/></svg>',
    "instagram": '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    "youtube": '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M23 7.5a3 3 0 0 0-2.11-2.12C19.03 4.88 12 4.88 12 4.88s-7.03 0-8.89.5A3 3 0 0 0 1 7.5 31.3 31.3 0 0 0 .5 12a31.3 31.3 0 0 0 .5 4.5 3 3 0 0 0 2.11 2.12c1.86.5 8.89.5 8.89.5s7.03 0 8.89-.5A3 3 0 0 0 23 16.5a31.3 31.3 0 0 0 .5-4.5 31.3 31.3 0 0 0-.5-4.5ZM9.75 15.02V8.98L15.5 12l-5.75 3.02Z"/></svg>',
    "dribbble": '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M8.5 3.5c3.5 4.5 5.5 10.5 6 17M15.5 3.5c-2.5 5-4.5 10.5-11 13.5"/></svg>',
    "website": '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    "email": '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14"/><path d="m3 7 9 6 9-6"/></svg>',
}


TEMPLATE_BRUTALIST_GRID = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Portfolio</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; border-radius: 0 !important; }
    body {
      margin: 0;
      background: #0b0b0d;
      color: #f4f4f5;
      font-family: 'Vazirmatn', 'Inter', system-ui, sans-serif;
      line-height: 1.7;
    }
    a { color: inherit; text-decoration: none; }
    .wrap { max-width: 1080px; margin: 0 auto; padding: 32px 20px 64px; }
    .topbar {
      display: flex; justify-content: space-between; align-items: center;
      background: #141417; border: 2px solid #d4d4d8; padding: 12px 18px; margin-bottom: 24px;
      font-family: 'JetBrains Mono', monospace; font-size: 13px; text-transform: uppercase; color: #d4d4d8;
    }
    .hero {
      display: grid; grid-template-columns: 1fr auto; gap: 24px;
      border: 2px solid #e4e4e7; padding: 28px; margin-bottom: 24px;
      background: #141417; box-shadow: 5px 5px 0 #27272a;
    }
    @media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
    .avatar {
      width: 132px; height: 132px; object-fit: cover;
      border: 2px solid #e4e4e7; background: #27272a;
    }
    .name { font-size: clamp(28px, 4vw, 44px); font-weight: 800; margin: 0 0 6px; line-height: 1.2; color: #ffffff; }
    .title { font-size: 18px; color: #d4d4d8; margin: 0 0 14px; }
    .bio { color: #a1a1aa; margin: 0 0 18px; max-width: 68ch; }
    .badge {
      display: inline-block; border: 1px solid #e4e4e7; padding: 4px 10px;
      font-size: 12px; font-weight: 700; background: #e4e4e7; color: #0b0b0d;
    }
    .meta-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      border: 2px solid #3f3f46; background: #18181b; margin-bottom: 24px;
    }
    .meta-cell { padding: 14px 18px; border: 1px solid #27272a; }
    .meta-label { font-size: 11px; color: #71717a; text-transform: uppercase; font-family: 'JetBrains Mono', monospace; }
    .meta-val { font-size: 15px; font-weight: 600; margin-top: 4px; word-break: break-word; color: #e4e4e7; }
    .links-row { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px;
      border: 2px solid #d4d4d8; background: #18181b; color: #f4f4f5;
      padding: 10px 16px; font-size: 14px; font-weight: 600;
      transition: background 0.15s, color 0.15s, border-color 0.15s;
    }
    .link-btn:hover { background: #27272a; border-color: #ffffff; }
    .resume-btn { background: #f4f4f5; color: #0b0b0d; border-color: #f4f4f5; }
    .resume-btn:hover { background: #d4d4d8; border-color: #d4d4d8; }
    .sections { display: grid; gap: 20px; }
    .section-card {
      border: 2px solid #3f3f46; padding: 22px 24px;
      background: #121215; box-shadow: 4px 4px 0 #27272a;
    }
    .section-card h2 {
      margin: 0 0 12px; padding-bottom: 10px; border-bottom: 1px solid #27272a;
      font-size: 20px; font-weight: 800; color: #fafafa;
    }
    .section-body { color: #d4d4d8; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
    .section-body a { text-decoration: underline; color: #ffffff; }
    .section-body code { background: #27272a; color: #e4e4e7; padding: 2px 6px; font-family: 'JetBrains Mono', monospace; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="topbar">
      <span>USER // #{{user_id}} (@{{username}})</span>
      <span>{{open_to_job_badge}}</span>
    </div>
    <section class="hero">
      <div>
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        {{resume_button_html}}
      </div>
      <div>{{avatar_html}}</div>
    </section>
    <div class="meta-grid">
      <div class="meta-cell"><div class="meta-label">PHONE</div><div class="meta-val">{{phone}}</div></div>
      <div class="meta-cell"><div class="meta-label">EMAIL</div><div class="meta-val">{{email}}</div></div>
      <div class="meta-cell"><div class="meta-label">LOCATION</div><div class="meta-val">{{location}}</div></div>
    </div>
    <div class="links-row">{{links_html}}</div>
    <div class="sections">{{sections_html}}</div>
  </div>
</body>
</html>"""


TEMPLATE_RESUME_MINIMAL = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — CV</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; border-radius: 0 !important; }
    body {
      margin: 0; background: #e4e4e7; color: #18181b;
      font-family: 'Vazirmatn', system-ui, sans-serif; line-height: 1.75;
      padding: 28px 16px;
    }
    a { color: inherit; text-decoration: none; }
    .page {
      max-width: 860px; margin: 0 auto; background: #ffffff;
      border: 2px solid #27272a; box-shadow: 6px 6px 0 #a1a1aa; padding: 36px;
    }
    .header {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 20px;
      border-bottom: 3px solid #18181b; padding-bottom: 24px; margin-bottom: 24px;
    }
    @media (max-width: 640px) { .header { flex-direction: column-reverse; } }
    .avatar { width: 108px; height: 108px; object-fit: cover; border: 2px solid #27272a; background: #f4f4f5; }
    .name { margin: 0; font-size: 34px; font-weight: 800; color: #09090b; }
    .title { margin: 4px 0 12px; font-size: 17px; font-weight: 600; color: #52525b; }
    .bio { color: #3f3f46; }
    .contact {
      font-family: 'JetBrains Mono', 'Vazirmatn', sans-serif; font-size: 13px; color: #3f3f46;
      background: #f4f4f5; border: 1px solid #d4d4d8; padding: 8px 12px;
      display: flex; flex-wrap: wrap; gap: 14px; margin-top: 10px;
    }
    .badge {
      display: inline-block; background: #27272a; color: #fafafa;
      padding: 3px 10px; font-size: 12px; font-weight: 700; margin-top: 12px;
    }
    .links-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 18px 0 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 7px;
      border: 1px solid #27272a; background: #fafafa; color: #18181b;
      padding: 7px 12px; font-size: 13px; font-weight: 600; transition: background 0.15s;
    }
    .resume-btn { background: #18181b; color: #ffffff; }
    .resume-btn:hover { background: #3f3f46; }
    .link-btn:hover { background: #e4e4e7; }
    .section-card { padding: 18px 0; border-top: 1px solid #d4d4d8; }
    .section-card h2 { margin: 0 0 8px; font-size: 19px; font-weight: 800; color: #18181b; }
    .section-body { color: #27272a; }
    .section-body a { text-decoration: underline; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <main class="page">
    <header class="header">
      <div>
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        <div class="contact">
          <span>{{phone}}</span>
          <span>{{email}}</span>
          <span>{{location}}</span>
        </div>
        <div>{{open_to_job_badge}}</div>
      </div>
      <div>{{avatar_html}}</div>
    </header>
    <div class="links-row">
      {{resume_button_html}}
      {{links_html}}
    </div>
    <div class="sections">{{sections_html}}</div>
  </main>
</body>
</html>"""


TEMPLATE_EDITORIAL_SPLIT = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Profile</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; border-radius: 0 !important; }
    body { margin: 0; background: #0d0d10; color: #e4e4e7; font-family: 'Vazirmatn', 'Inter', system-ui, sans-serif; line-height: 1.75; }
    a { color: inherit; text-decoration: none; }
    .split { display: grid; grid-template-columns: 340px 1fr; min-height: 100vh; }
    @media (max-width: 860px) { .split { grid-template-columns: 1fr; } }
    .aside {
      border-inline-end: 2px solid #3f3f46; padding: 32px 24px; background: #16161a;
      display: flex; flex-direction: column; gap: 16px;
    }
    .avatar { width: 100%; max-width: 200px; aspect-ratio: 1; object-fit: cover; border: 2px solid #d4d4d8; background: #27272a; }
    .name { margin: 0; font-size: 28px; font-weight: 800; color: #ffffff; }
    .title { margin: 0; color: #a1a1aa; font-size: 15px; }
    .badge { display: inline-block; background: #e4e4e7; color: #0b0b0d; padding: 3px 10px; font-size: 12px; font-weight: 800; width: fit-content; }
    .info { border-top: 1px solid #27272a; padding-top: 14px; font-size: 14px; color: #d4d4d8; display: grid; gap: 6px; }
    .links-row { display: grid; gap: 8px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px;
      border: 1px solid #3f3f46; background: #1f1f24; color: #f4f4f5;
      padding: 9px 12px; font-size: 13px; font-weight: 600; transition: background 0.15s, border-color 0.15s;
    }
    .resume-btn { background: #f4f4f5; color: #0b0b0d; border-color: #f4f4f5; font-weight: 800; }
    .resume-btn:hover { background: #d4d4d8; }
    .link-btn:hover { background: #27272a; border-color: #d4d4d8; }
    .main { padding: 40px 32px; display: grid; gap: 24px; align-content: start; }
    .bio-box { border: 2px solid #3f3f46; padding: 20px; font-size: 16px; background: #141418; color: #e4e4e7; }
    .section-card { border-bottom: 1px solid #27272a; padding-bottom: 20px; }
    .section-card h2 { margin: 0 0 10px; font-size: 22px; font-weight: 800; color: #fafafa; }
    .section-body { color: #d4d4d8; }
    .section-body a { text-decoration: underline; color: #ffffff; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <div class="split">
    <aside class="aside">
      {{avatar_html}}
      <div>
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
      </div>
      {{open_to_job_badge}}
      <div class="info">
        <div>{{phone}}</div>
        <div>{{email}}</div>
        <div>{{location}}</div>
      </div>
      {{resume_button_html}}
      <div class="links-row">{{links_html}}</div>
    </aside>
    <main class="main">
      <div class="bio-box">{{bio}}</div>
      {{sections_html}}
    </main>
  </div>
</body>
</html>"""


TEMPLATE_CYBER_TERMINAL = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Cyber Portfolio</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; border-radius: 0 !important; }
    body {
      margin: 0; background: #060b19; color: #e0f2fe;
      font-family: 'Vazirmatn', 'Inter', system-ui, sans-serif; line-height: 1.7;
      background-image: linear-gradient(to right, rgba(34,211,238,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.06) 1px, transparent 1px);
      background-size: 28px 28px;
    }
    a { color: inherit; text-decoration: none; }
    .wrap { max-width: 1060px; margin: 0 auto; padding: 32px 20px 64px; }
    .topbar {
      display: flex; justify-content: space-between; align-items: center;
      border: 2px solid #22d3ee; background: #0b1428; padding: 12px 18px; margin-bottom: 24px;
      font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #67e8f9;
    }
    .hero {
      display: grid; grid-template-columns: 1fr auto; gap: 24px;
      border: 2px solid #22d3ee; background: #0c1730; padding: 28px; margin-bottom: 24px;
      box-shadow: 0 0 22px rgba(34,211,238,0.18), 6px 6px 0 #0284c7;
      clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 18px 100%, 0 calc(100% - 18px));
    }
    @media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
    .avatar { width: 132px; height: 132px; object-fit: cover; border: 2px solid #22d3ee; background: #1e293b; }
    .name { font-size: clamp(28px, 4vw, 42px); font-weight: 800; margin: 0 0 6px; color: #ffffff; }
    .title { font-size: 18px; color: #38bdf8; margin: 0 0 12px; font-weight: 600; }
    .bio { color: #bae6fd; margin: 0 0 18px; max-width: 68ch; }
    .badge { display: inline-block; background: #22d3ee; color: #060b19; padding: 4px 10px; font-size: 12px; font-weight: 800; }
    .meta-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); border: 2px solid #0284c7; background: #091225; margin-bottom: 24px; }
    .meta-cell { padding: 14px 18px; border: 1px solid #164e63; }
    .meta-label { font-size: 11px; color: #38bdf8; font-family: 'JetBrains Mono', monospace; }
    .meta-val { font-size: 15px; font-weight: 600; margin-top: 4px; color: #f0f9ff; word-break: break-word; }
    .links-row { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px;
      border: 2px solid #22d3ee; background: #0b1428; color: #67e8f9;
      padding: 10px 16px; font-size: 14px; font-weight: 700; transition: 0.15s;
    }
    .link-btn:hover { background: #164e63; color: #ffffff; }
    .resume-btn { background: #22d3ee; color: #060b19; }
    .resume-btn:hover { background: #67e8f9; }
    .sections { display: grid; gap: 20px; }
    .section-card { border: 2px solid #0284c7; background: #0b1428; padding: 22px 24px; box-shadow: 4px 4px 0 #164e63; }
    .section-card h2 { margin: 0 0 12px; padding-bottom: 10px; border-bottom: 1px solid #164e63; font-size: 20px; font-weight: 800; color: #67e8f9; }
    .section-body { color: #e0f2fe; }
    .section-body a { color: #38bdf8; text-decoration: underline; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="topbar">
      <span>SYS // #{{user_id}} (@{{username}})</span>
      <span>{{open_to_job_badge}}</span>
    </div>
    <section class="hero">
      <div>
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        {{resume_button_html}}
      </div>
      <div>{{avatar_html}}</div>
    </section>
    <div class="meta-grid">
      <div class="meta-cell"><div class="meta-label">PHONE</div><div class="meta-val">{{phone}}</div></div>
      <div class="meta-cell"><div class="meta-label">EMAIL</div><div class="meta-val">{{email}}</div></div>
      <div class="meta-cell"><div class="meta-label">LOCATION</div><div class="meta-val">{{location}}</div></div>
    </div>
    <div class="links-row">{{links_html}}</div>
    <div class="sections">{{sections_html}}</div>
  </div>
</body>
</html>"""


TEMPLATE_BAUHAUS_POP = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Bauhaus Portfolio</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; border-radius: 0 !important; }
    body {
      margin: 0; background: #f8f4ec; color: #18181b;
      font-family: 'Vazirmatn', 'Inter', system-ui, sans-serif; line-height: 1.7; padding: 28px 16px 56px;
    }
    a { color: inherit; text-decoration: none; }
    .wrap { max-width: 980px; margin: 0 auto; }
    .accent-bar { display: grid; grid-template-columns: 3fr 1fr 1fr; height: 14px; border: 2px solid #18181b; margin-bottom: 20px; }
    .accent-bar span:nth-child(1) { background: #1d4ed8; }
    .accent-bar span:nth-child(2) { background: #dc2626; border-inline: 2px solid #18181b; }
    .accent-bar span:nth-child(3) { background: #eab308; }
    .hero {
      display: grid; grid-template-columns: 1fr auto; gap: 24px;
      background: #ffffff; border: 3px solid #18181b; padding: 28px; margin-bottom: 22px;
      box-shadow: 7px 7px 0 #1d4ed8;
    }
    @media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
    .avatar { width: 128px; height: 128px; object-fit: cover; border: 3px solid #18181b; box-shadow: 4px 4px 0 #eab308; }
    .name { margin: 0 0 6px; font-size: clamp(28px, 4vw, 40px); font-weight: 800; color: #111827; }
    .title { margin: 0 0 12px; font-size: 18px; font-weight: 700; color: #1d4ed8; }
    .bio { color: #3f3f46; margin: 0 0 16px; max-width: 65ch; }
    .badge { display: inline-block; background: #eab308; color: #18181b; border: 2px solid #18181b; padding: 3px 10px; font-size: 12px; font-weight: 800; margin-bottom: 12px; }
    .meta-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); border: 2px solid #18181b; background: #fffdf7; margin-bottom: 20px; }
    .meta-cell { padding: 12px 16px; border: 1px solid #d4d4d8; }
    .meta-label { font-size: 11px; color: #dc2626; font-weight: 800; font-family: 'JetBrains Mono', monospace; }
    .meta-val { font-size: 14px; font-weight: 700; margin-top: 3px; word-break: break-word; }
    .links-row { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px;
      border: 2px solid #18181b; background: #ffffff; color: #18181b;
      padding: 9px 15px; font-size: 13px; font-weight: 700; box-shadow: 3px 3px 0 #18181b; transition: 0.12s;
    }
    .link-btn:hover { background: #eab308; }
    .resume-btn { background: #dc2626; color: #ffffff; }
    .resume-btn:hover { background: #b91c1c; }
    .sections { display: grid; gap: 18px; }
    .section-card { background: #ffffff; border: 2px solid #18181b; padding: 22px; box-shadow: 5px 5px 0 #18181b; }
    .section-card h2 { margin: 0 0 10px; padding-bottom: 8px; border-bottom: 2px solid #1d4ed8; font-size: 20px; font-weight: 800; }
    .section-body a { color: #1d4ed8; text-decoration: underline; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="accent-bar"><span></span><span></span><span></span></div>
    <section class="hero">
      <div>
        {{open_to_job_badge}}
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        {{resume_button_html}}
      </div>
      <div>{{avatar_html}}</div>
    </section>
    <div class="meta-grid">
      <div class="meta-cell"><div class="meta-label">PHONE</div><div class="meta-val">{{phone}}</div></div>
      <div class="meta-cell"><div class="meta-label">EMAIL</div><div class="meta-val">{{email}}</div></div>
      <div class="meta-cell"><div class="meta-label">LOCATION</div><div class="meta-val">{{location}}</div></div>
    </div>
    <div class="links-row">{{links_html}}</div>
    <div class="sections">{{sections_html}}</div>
  </div>
</body>
</html>"""


TEMPLATE_ACID_BRUTAL = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Acid Brutal</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; border-radius: 0 !important; }
    body { margin: 0; background: #0a0d08; color: #f7fee7; font-family: 'Vazirmatn', sans-serif; line-height: 1.7; }
    a { color: inherit; text-decoration: none; }
    .wrap { max-width: 1020px; margin: 0 auto; padding: 32px 20px 64px; }
    .hero {
      display: grid; grid-template-columns: 1fr auto; gap: 24px;
      border: 2px solid #bef264; background: #12180e; padding: 28px; margin-bottom: 22px;
      box-shadow: 6px 6px 0 #65a30d;
    }
    @media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
    .avatar { width: 128px; height: 128px; object-fit: cover; border: 2px solid #bef264; }
    .name { margin: 0 0 6px; font-size: clamp(28px, 4vw, 42px); font-weight: 800; color: #ecfccb; }
    .title { margin: 0 0 12px; font-size: 18px; color: #bef264; font-weight: 700; }
    .bio { color: #d9f99d; opacity: 0.85; margin: 0 0 18px; max-width: 66ch; }
    .badge { display: inline-block; background: #bef264; color: #0a0d08; padding: 3px 10px; font-size: 12px; font-weight: 800; margin-bottom: 10px; }
    .links-row { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px;
      border: 2px solid #bef264; background: #141b10; color: #bef264;
      padding: 10px 15px; font-size: 13px; font-weight: 700; transition: 0.15s;
    }
    .link-btn:hover { background: #bef264; color: #0a0d08; }
    .resume-btn { background: #bef264; color: #0a0d08; }
    .resume-btn:hover { background: #d9f99d; }
    .meta { display: flex; flex-wrap: wrap; gap: 18px; border: 1px solid #3f6212; background: #11160d; padding: 12px 18px; margin-bottom: 20px; font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #d9f99d; }
    .sections { display: grid; gap: 18px; }
    .section-card { border: 2px solid #4d7c0f; background: #11160d; padding: 22px; }
    .section-card h2 { margin: 0 0 10px; padding-bottom: 8px; border-bottom: 1px solid #3f6212; font-size: 20px; font-weight: 800; color: #bef264; }
    .section-body a { color: #bef264; text-decoration: underline; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <div>
        {{open_to_job_badge}}
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        {{resume_button_html}}
      </div>
      <div>{{avatar_html}}</div>
    </section>
    <div class="meta">
      <span>{{phone}}</span>
      <span>{{email}}</span>
      <span>{{location}}</span>
    </div>
    <div class="links-row">{{links_html}}</div>
    <div class="sections">{{sections_html}}</div>
  </div>
</body>
</html>"""


TEMPLATE_SAKURA_BLOSSOM = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Sakura Blossom</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0; background: linear-gradient(160deg, #fff5f7 0%, #ffe4ec 55%, #fdf2f8 100%);
      color: #3b0724; font-family: 'Vazirmatn', 'Inter', system-ui, sans-serif; line-height: 1.75;
      min-height: 100vh; overflow-x: hidden; position: relative;
    }
    a { color: inherit; text-decoration: none; }
    .petals { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }
    .petal {
      position: absolute; top: -30px; width: 14px; height: 18px;
      background: radial-gradient(circle at 30% 30%, #fbcfe8, #f472b6);
      border-radius: 80% 0 80% 20%; opacity: 0.65;
      animation: fall linear infinite;
    }
    .petal:nth-child(1) { left: 8%; animation-duration: 11s; animation-delay: 0s; }
    .petal:nth-child(2) { left: 22%; animation-duration: 14s; animation-delay: 2s; width: 11px; height: 14px; }
    .petal:nth-child(3) { left: 41%; animation-duration: 10s; animation-delay: 4s; }
    .petal:nth-child(4) { left: 63%; animation-duration: 15s; animation-delay: 1s; width: 16px; height: 20px; }
    .petal:nth-child(5) { left: 79%; animation-duration: 12s; animation-delay: 3s; }
    .petal:nth-child(6) { left: 91%; animation-duration: 13s; animation-delay: 5s; width: 12px; height: 15px; }
    @keyframes fall {
      0% { transform: translateY(-20px) rotate(0deg) translateX(0); opacity: 0; }
      15% { opacity: 0.7; }
      85% { opacity: 0.65; }
      100% { transform: translateY(105vh) rotate(320deg) translateX(35px); opacity: 0; }
    }
    .wrap { position: relative; z-index: 1; max-width: 960px; margin: 0 auto; padding: 36px 20px 64px; }
    .hero {
      display: grid; grid-template-columns: 1fr auto; gap: 24px;
      background: rgba(255, 255, 255, 0.88); backdrop-filter: blur(8px);
      border: 2px solid #f472b6; border-radius: 22px; padding: 30px; margin-bottom: 22px;
      box-shadow: 0 12px 32px rgba(244, 114, 182, 0.22);
    }
    @media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
    .avatar {
      width: 128px; height: 128px; object-fit: cover; border-radius: 22px;
      border: 3px solid #ec4899; box-shadow: 0 6px 18px rgba(236, 72, 153, 0.25);
    }
    .name { margin: 0 0 6px; font-size: clamp(28px, 4vw, 40px); font-weight: 800; color: #500724; }
    .title { margin: 0 0 12px; font-size: 18px; font-weight: 700; color: #db2777; }
    .bio { color: #831843; margin: 0 0 18px; max-width: 65ch; }
    .badge {
      display: inline-block; background: #fce7f3; color: #be185d; border: 1.5px solid #f472b6;
      border-radius: 999px; padding: 3px 12px; font-size: 12px; font-weight: 800; margin-bottom: 10px;
    }
    .meta-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 20px;
    }
    .meta-cell {
      background: rgba(255, 255, 255, 0.82); border: 1.5px solid #fbcfe8; border-radius: 16px; padding: 12px 16px;
    }
    .meta-label { font-size: 11px; color: #be185d; font-family: 'JetBrains Mono', monospace; font-weight: 700; }
    .meta-val { font-size: 14px; font-weight: 700; margin-top: 3px; color: #500724; word-break: break-word; }
    .links-row { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px; border-radius: 999px;
      border: 1.5px solid #f472b6; background: #ffffff; color: #9d174d;
      padding: 9px 16px; font-size: 13px; font-weight: 700; transition: 0.15s;
    }
    .link-btn:hover { background: #fce7f3; border-color: #db2777; }
    .resume-btn { background: #db2777; border-color: #db2777; color: #ffffff; }
    .resume-btn:hover { background: #be185d; }
    .sections { display: grid; gap: 18px; }
    .section-card {
      background: rgba(255, 255, 255, 0.88); border: 1.5px solid #f9a8d4;
      border-radius: 20px; padding: 22px 24px; box-shadow: 0 8px 24px rgba(244, 114, 182, 0.14);
    }
    .section-card h2 {
      margin: 0 0 10px; padding-bottom: 8px; border-bottom: 1px dashed #f9a8d4;
      font-size: 20px; font-weight: 800; color: #831843;
    }
    .section-body a { color: #db2777; text-decoration: underline; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <div class="petals" aria-hidden="true">
    <span class="petal"></span><span class="petal"></span><span class="petal"></span>
    <span class="petal"></span><span class="petal"></span><span class="petal"></span>
  </div>
  <div class="wrap">
    <section class="hero">
      <div>
        {{open_to_job_badge}}
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        {{resume_button_html}}
      </div>
      <div>{{avatar_html}}</div>
    </section>
    <div class="meta-grid">
      <div class="meta-cell"><div class="meta-label">PHONE</div><div class="meta-val">{{phone}}</div></div>
      <div class="meta-cell"><div class="meta-label">EMAIL</div><div class="meta-val">{{email}}</div></div>
      <div class="meta-cell"><div class="meta-label">LOCATION</div><div class="meta-val">{{location}}</div></div>
    </div>
    <div class="links-row">{{links_html}}</div>
    <div class="sections">{{sections_html}}</div>
  </div>
</body>
</html>"""


TEMPLATE_EMERALD_STUDIO = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Emerald Studio</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #04120c; color: #ecfdf5; font-family: 'Vazirmatn', 'Inter', system-ui, sans-serif; line-height: 1.75; }
    a { color: inherit; text-decoration: none; }
    .wrap { max-width: 1020px; margin: 0 auto; padding: 32px 20px 64px; }
    .hero {
      display: grid; grid-template-columns: 1fr auto; gap: 24px;
      border: 2px solid #34d399; border-radius: 6px; background: #081f15; padding: 28px; margin-bottom: 22px;
      box-shadow: 5px 5px 0 #059669;
    }
    @media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
    .avatar { width: 128px; height: 128px; object-fit: cover; border-radius: 6px; border: 2px solid #34d399; }
    .name { margin: 0 0 6px; font-size: clamp(28px, 4vw, 42px); font-weight: 800; color: #ffffff; }
    .title { margin: 0 0 12px; font-size: 18px; color: #6ee7b7; font-weight: 700; }
    .bio { color: #a7f3d0; margin: 0 0 18px; max-width: 66ch; }
    .badge { display: inline-block; background: #34d399; color: #04120c; border-radius: 4px; padding: 3px 10px; font-size: 12px; font-weight: 800; margin-bottom: 10px; }
    .meta { display: flex; flex-wrap: wrap; gap: 18px; border: 1px solid #065f46; border-radius: 4px; background: #061810; padding: 12px 18px; margin-bottom: 20px; font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #6ee7b7; }
    .links-row { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px; border-radius: 4px;
      border: 2px solid #34d399; background: #081f15; color: #6ee7b7;
      padding: 10px 15px; font-size: 13px; font-weight: 700; transition: 0.15s;
    }
    .link-btn:hover { background: #34d399; color: #04120c; }
    .resume-btn { background: #34d399; color: #04120c; }
    .resume-btn:hover { background: #6ee7b7; }
    .sections { display: grid; gap: 18px; }
    .section-card { border: 2px solid #059669; border-radius: 6px; background: #071b12; padding: 22px; }
    .section-card h2 { margin: 0 0 10px; padding-bottom: 8px; border-bottom: 1px solid #065f46; font-size: 20px; font-weight: 800; color: #6ee7b7; }
    .section-body a { color: #34d399; text-decoration: underline; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <div>
        {{open_to_job_badge}}
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        {{resume_button_html}}
      </div>
      <div>{{avatar_html}}</div>
    </section>
    <div class="meta"><span>{{phone}}</span><span>{{email}}</span><span>{{location}}</span></div>
    <div class="links-row">{{links_html}}</div>
    <div class="sections">{{sections_html}}</div>
  </div>
</body>
</html>"""


TEMPLATE_SUNSET_SYNTH = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Sunset Synth</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0; background: linear-gradient(180deg, #140812 0%, #240c1e 100%);
      color: #fff1f2; font-family: 'Vazirmatn', 'Inter', system-ui, sans-serif; line-height: 1.75; min-height: 100vh;
    }
    a { color: inherit; text-decoration: none; }
    .wrap { max-width: 1020px; margin: 0 auto; padding: 32px 20px 64px; }
    .hero {
      display: grid; grid-template-columns: 1fr auto; gap: 24px;
      border: 2.5px solid #fb7185; border-radius: 6px; background: #210d1d; padding: 28px; margin-bottom: 22px;
      box-shadow: 6px 6px 0 #e11d48;
    }
    @media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
    .avatar { width: 128px; height: 128px; object-fit: cover; border: 2.5px solid #fb923c; border-radius: 6px; }
    .name { margin: 0 0 6px; font-size: clamp(28px, 4vw, 42px); font-weight: 800; color: #ffffff; }
    .title { margin: 0 0 12px; font-size: 18px; color: #fdba74; font-weight: 700; }
    .bio { color: #fecdd3; margin: 0 0 18px; max-width: 66ch; }
    .badge { display: inline-block; background: linear-gradient(90deg, #fb7185, #fb923c); color: #140812; padding: 3px 10px; font-size: 12px; font-weight: 800; margin-bottom: 10px; }
    .meta { display: flex; flex-wrap: wrap; gap: 18px; border: 1.5px solid #9f1239; background: #1a0a17; padding: 12px 18px; margin-bottom: 20px; font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #fda4af; }
    .links-row { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px;
      border: 2px solid #fb7185; background: #210d1d; color: #fecdd3;
      padding: 10px 15px; font-size: 13px; font-weight: 700; transition: 0.15s;
    }
    .link-btn:hover { background: #fb7185; color: #140812; }
    .resume-btn { background: linear-gradient(90deg, #fb7185, #fb923c); border-color: #fb923c; color: #140812; }
    .resume-btn:hover { opacity: 0.9; }
    .sections { display: grid; gap: 18px; }
    .section-card { border: 2px solid #be123c; border-radius: 6px; background: #1b0a17; padding: 22px; }
    .section-card h2 { margin: 0 0 10px; padding-bottom: 8px; border-bottom: 1px solid #881337; font-size: 20px; font-weight: 800; color: #fdba74; }
    .section-body a { color: #fb923c; text-decoration: underline; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <div>
        {{open_to_job_badge}}
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        {{resume_button_html}}
      </div>
      <div>{{avatar_html}}</div>
    </section>
    <div class="meta"><span>{{phone}}</span><span>{{email}}</span><span>{{location}}</span></div>
    <div class="links-row">{{links_html}}</div>
    <div class="sections">{{sections_html}}</div>
  </div>
</body>
</html>"""


TEMPLATE_BANANA_POP = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Banana Pop</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0; color: #291d0a; font-family: 'Vazirmatn', 'Inter', system-ui, sans-serif; line-height: 1.75;
      background-color: #fef9c3;
      background-image: radial-gradient(rgba(234, 179, 8, 0.35) 2px, transparent 2px);
      background-size: 24px 24px;
    }
    a { color: inherit; text-decoration: none; }
    .wrap { max-width: 980px; margin: 0 auto; padding: 32px 20px 64px; }
    .hero {
      display: grid; grid-template-columns: 1fr auto; gap: 24px;
      background: #ffffff; border: 3px solid #291d0a; border-radius: 16px;
      padding: 28px; margin-bottom: 22px; box-shadow: 6px 6px 0 #eab308;
    }
    @media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
    .avatar { width: 128px; height: 128px; object-fit: cover; border: 3px solid #291d0a; border-radius: 14px; box-shadow: 4px 4px 0 #facc15; }
    .name { margin: 0 0 6px; font-size: clamp(28px, 4vw, 40px); font-weight: 800; color: #1c1305; }
    .title { margin: 0 0 12px; font-size: 18px; font-weight: 700; color: #b45309; }
    .bio { color: #57411b; margin: 0 0 18px; max-width: 65ch; }
    .badge { display: inline-block; background: #facc15; color: #291d0a; border: 2px solid #291d0a; border-radius: 999px; padding: 3px 12px; font-size: 12px; font-weight: 800; margin-bottom: 10px; }
    .meta { display: flex; flex-wrap: wrap; gap: 16px; background: #fef08a; border: 2.5px solid #291d0a; border-radius: 12px; padding: 12px 18px; margin-bottom: 20px; font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 700; }
    .links-row { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px; border-radius: 999px;
      border: 2.5px solid #291d0a; background: #ffffff; color: #291d0a;
      padding: 9px 16px; font-size: 13px; font-weight: 800; box-shadow: 3px 3px 0 #291d0a; transition: 0.12s;
    }
    .link-btn:hover { background: #fde047; }
    .resume-btn { background: #291d0a; color: #fef08a; }
    .resume-btn:hover { background: #422e10; }
    .sections { display: grid; gap: 18px; }
    .section-card { background: #ffffff; border: 2.5px solid #291d0a; border-radius: 14px; padding: 22px; box-shadow: 5px 5px 0 #facc15; }
    .section-card h2 { margin: 0 0 10px; padding-bottom: 8px; border-bottom: 2px solid #fde047; font-size: 20px; font-weight: 800; }
    .section-body a { color: #b45309; text-decoration: underline; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <div>
        {{open_to_job_badge}}
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        {{resume_button_html}}
      </div>
      <div>{{avatar_html}}</div>
    </section>
    <div class="meta"><span>{{phone}}</span><span>{{email}}</span><span>{{location}}</span></div>
    <div class="links-row">{{links_html}}</div>
    <div class="sections">{{sections_html}}</div>
  </div>
</body>
</html>"""


TEMPLATE_ROYAL_CRIMSON = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Royal Crimson</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; border-radius: 0 !important; }
    body {
      margin: 0; color: #f5f5f4; font-family: 'Vazirmatn', 'Inter', system-ui, sans-serif; line-height: 1.75;
      background-color: #18181b;
      background-image: repeating-linear-gradient(45deg, rgba(212,175,55,0.05) 0, rgba(212,175,55,0.05) 1px, transparent 1px, transparent 26px),
                        repeating-linear-gradient(-45deg, rgba(153,27,27,0.09) 0, rgba(153,27,27,0.09) 1px, transparent 1px, transparent 26px);
      background-size: 36px 36px;
    }
    a { color: inherit; text-decoration: none; }
    .wrap { max-width: 1020px; margin: 0 auto; padding: 32px 20px 64px; }
    .gold-rule { height: 4px; background: linear-gradient(90deg, #991b1b, #d4af37, #991b1b); margin-bottom: 22px; }
    .hero {
      display: grid; grid-template-columns: 1fr auto; gap: 24px;
      border: 2px solid #991b1b; background: linear-gradient(145deg, #27272a, #280b10);
      padding: 28px; margin-bottom: 22px; box-shadow: 5px 5px 0 #7f1d1d, inset 0 0 0 1px rgba(212,175,55,0.28);
    }
    @media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
    .avatar { width: 128px; height: 128px; object-fit: cover; border: 2px solid #d4af37; }
    .name { margin: 0 0 6px; font-size: clamp(28px, 4vw, 42px); font-weight: 800; color: #fafaf9; }
    .title { margin: 0 0 12px; font-size: 18px; color: #e5c158; font-weight: 700; }
    .bio { color: #d4d4d8; margin: 0 0 18px; max-width: 66ch; }
    .badge { display: inline-block; background: #991b1b; color: #fef3c7; border: 1px solid #d4af37; padding: 3px 10px; font-size: 12px; font-weight: 800; margin-bottom: 10px; }
    .meta { display: flex; flex-wrap: wrap; gap: 18px; border: 1px solid #52525b; border-inline-start: 4px solid #d4af37; background: #202024; padding: 12px 18px; margin-bottom: 20px; font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #e4e4e7; }
    .links-row { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px;
      border: 1.5px solid #71717a; background: #27272a; color: #f5f5f4;
      padding: 10px 15px; font-size: 13px; font-weight: 700; transition: 0.15s;
    }
    .link-btn:hover { background: #991b1b; border-color: #d4af37; color: #fef3c7; }
    .resume-btn { background: #991b1b; border-color: #d4af37; color: #fef3c7; }
    .resume-btn:hover { background: #b91c1c; }
    .sections { display: grid; gap: 18px; }
    .section-card { border: 1.5px solid #3f3f46; border-top: 3px solid #991b1b; background: #202024; padding: 22px; }
    .section-card h2 { margin: 0 0 10px; padding-bottom: 8px; border-bottom: 1px solid rgba(212,175,55,0.3); font-size: 20px; font-weight: 800; color: #e5c158; }
    .section-body a { color: #f87171; text-decoration: underline; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="gold-rule"></div>
    <section class="hero">
      <div>
        {{open_to_job_badge}}
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        {{resume_button_html}}
      </div>
      <div>{{avatar_html}}</div>
    </section>
    <div class="meta"><span>{{phone}}</span><span>{{email}}</span><span>{{location}}</span></div>
    <div class="links-row">{{links_html}}</div>
    <div class="sections">{{sections_html}}</div>
  </div>
</body>
</html>"""


TEMPLATE_AMETHYST_VELVET = """<!DOCTYPE html>
<html lang="fa" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{name}} — Amethyst Velvet</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;700&family=Vazirmatn:wght@400;600;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: radial-gradient(circle at top right, #2e1065 0%, #12091f 58%); color: #f3e8ff; font-family: 'Vazirmatn', 'Inter', system-ui, sans-serif; line-height: 1.75; min-height: 100vh; }
    a { color: inherit; text-decoration: none; }
    .wrap { max-width: 980px; margin: 0 auto; padding: 34px 20px 64px; }
    .hero {
      display: grid; grid-template-columns: 1fr auto; gap: 24px;
      background: rgba(28, 16, 48, 0.88); border: 2px solid #a855f7;
      border-radius: 22px 4px 22px 4px; padding: 28px; margin-bottom: 22px;
      box-shadow: 0 12px 30px rgba(168, 85, 247, 0.25);
    }
    @media (max-width: 700px) { .hero { grid-template-columns: 1fr; } }
    .avatar { width: 128px; height: 128px; object-fit: cover; border: 2px solid #e879f9; border-radius: 18px 4px 18px 4px; }
    .name { margin: 0 0 6px; font-size: clamp(28px, 4vw, 40px); font-weight: 800; color: #ffffff; }
    .title { margin: 0 0 12px; font-size: 18px; color: #e879f9; font-weight: 700; }
    .bio { color: #d8b4fe; margin: 0 0 18px; max-width: 65ch; }
    .badge { display: inline-block; background: linear-gradient(90deg, #a855f7, #ec4899); color: #ffffff; border-radius: 999px; padding: 3px 12px; font-size: 12px; font-weight: 800; margin-bottom: 10px; }
    .meta { display: flex; flex-wrap: wrap; gap: 18px; border: 1.5px solid #6b21a8; border-radius: 14px 4px 14px 4px; background: #190d2b; padding: 12px 18px; margin-bottom: 20px; font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #e9d5ff; }
    .links-row { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .link-btn, .resume-btn {
      display: inline-flex; align-items: center; gap: 8px; border-radius: 12px 3px 12px 3px;
      border: 1.5px solid #a855f7; background: #1f1035; color: #f3e8ff;
      padding: 9px 15px; font-size: 13px; font-weight: 700; transition: 0.15s;
    }
    .link-btn:hover { background: #a855f7; color: #12091f; }
    .resume-btn { background: linear-gradient(90deg, #a855f7, #e879f9); border-color: #e879f9; color: #12091f; font-weight: 800; }
    .sections { display: grid; gap: 18px; }
    .section-card { background: rgba(28, 16, 48, 0.85); border: 1.5px solid #7e22ce; border-radius: 18px 4px 18px 4px; padding: 22px; }
    .section-card h2 { margin: 0 0 10px; padding-bottom: 8px; border-bottom: 1px solid #581c87; font-size: 20px; font-weight: 800; color: #e879f9; }
    .section-body a { color: #e879f9; text-decoration: underline; }
    .section-body ul, .section-body ol { padding-inline-start: 22px; }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="hero">
      <div>
        {{open_to_job_badge}}
        <h1 class="name">{{name}}</h1>
        <p class="title">{{title}}</p>
        <p class="bio">{{bio}}</p>
        {{resume_button_html}}
      </div>
      <div>{{avatar_html}}</div>
    </section>
    <div class="meta"><span>{{phone}}</span><span>{{email}}</span><span>{{location}}</span></div>
    <div class="links-row">{{links_html}}</div>
    <div class="sections">{{sections_html}}</div>
  </div>
</body>
</html>"""


TEMPLATES_CATALOG = [
    {
        "id": "brutalist-grid",
        "name_fa": "گرید بروتالیست تیره",
        "name_en": "Brutalist Dark Grid",
        "description_fa": "قالب مدرن با خطوط تیز و سایه‌های خاکستری تیره",
        "description_en": "Modern sharp-edged dark monochrome grid layout",
        "html": TEMPLATE_BRUTALIST_GRID,
    },
    {
        "id": "resume-minimal",
        "name_fa": "رزومه مینیمال روشن",
        "name_en": "Minimalist White CV",
        "description_fa": "چیدمان سفید/خاکستری الهام‌گرفته از تایپوگرافی سوئیسی",
        "description_en": "Clean white/gray Swiss-inspired CV layout",
        "html": TEMPLATE_RESUME_MINIMAL,
    },
    {
        "id": "editorial-split",
        "name_fa": "دوسطونی ادیتوریال",
        "name_en": "Editorial Split Sidebar",
        "description_fa": "ستون کناری مشخصات به همراه بخش محتوای گسترده",
        "description_en": "Sidebar profile column paired with an editorial content flow",
        "html": TEMPLATE_EDITORIAL_SPLIT,
    },
    {
        "id": "cyber-terminal",
        "name_fa": "ترمینال سایبری (آبی نئون)",
        "name_en": "Cyber Neon Terminal",
        "description_fa": "قالب تیره سرمه‌ای با خطوط آبی سایبری و شبکه فنی",
        "description_en": "Midnight navy grid layout with electric cyan highlights",
        "html": TEMPLATE_CYBER_TERMINAL,
    },
    {
        "id": "bauhaus-pop",
        "name_fa": "باهاوس رنگی (روشن)",
        "name_en": "Bauhaus Color Pop",
        "description_fa": "ترکیب رنگ‌های کبالت، قرمز و زرد با پس‌زمینه کرم",
        "description_en": "Warm cream canvas with cobalt blue, vermilion, and ochre blocks",
        "html": TEMPLATE_BAUHAUS_POP,
    },
    {
        "id": "acid-brutal",
        "name_fa": "نئون لیمو (اسید بروتال)",
        "name_en": "Acid Lime Brutalist",
        "description_fa": "پس‌زمینه زغالی تیره با حاشیه‌ها و نشان‌های لیمویی تند",
        "description_en": "Deep obsidian layout with sharp acid-lime accents",
        "html": TEMPLATE_ACID_BRUTAL,
    },
    {
        "id": "sakura-blossom",
        "name_fa": "شکوفه گیلاس (ساکورا)",
        "name_en": "Cherry Blossom (Sakura)",
        "description_fa": "تم صورتی لطیف با گلبرگ‌های متحرک شکوفه گیلاس و کارت‌های گرد",
        "description_en": "Blush cherry blossom palette with drifting sakura petals and rounded cards",
        "html": TEMPLATE_SAKURA_BLOSSOM,
    },
    {
        "id": "emerald-studio",
        "name_fa": "استودیو زمردی",
        "name_en": "Emerald Forest Studio",
        "description_fa": "زمینه سبز تیره جنگلی با خطوط زمردی و چیدمان مدرن",
        "description_en": "Deep evergreen canvas with crisp mint-emerald highlights",
        "html": TEMPLATE_EMERALD_STUDIO,
    },
    {
        "id": "sunset-synth",
        "name_fa": "غروب نئون (سان‌ست)",
        "name_en": "Sunset Synthwave",
        "description_fa": "تم غروب مرجانی و کهربایی با کنتراست مدرن",
        "description_en": "Warm twilight coral and amber gradient accents",
        "html": TEMPLATE_SUNSET_SYNTH,
    },
    {
        "id": "banana-pop",
        "name_fa": "موزی شاد (بانانا)",
        "name_en": "Banana Pop",
        "description_fa": "زمینه زرد موزی شاد با حاشیه‌های قهوه‌ای تیره و کارت‌های گرد",
        "description_en": "Sunny banana-cream palette with bold espresso borders & pills",
        "html": TEMPLATE_BANANA_POP,
    },
    {
        "id": "royal-crimson",
        "name_fa": "سلطنتی (قرمز، خاکستری، طلایی)",
        "name_en": "Royal Crimson & Gold",
        "description_fa": "ترکیب باوقار زغالی، قرمز سلطنتی و رگه‌های ظریف طلایی",
        "description_en": "Regal slate-gray & deep crimson accented with subtle gold trim",
        "html": TEMPLATE_ROYAL_CRIMSON,
    },
    {
        "id": "amethyst-velvet",
        "name_fa": "آمیتیست بنفش (مخملی)",
        "name_en": "Amethyst Velvet",
        "description_fa": "بنفش مخملی عمیق با گوشه‌های مورب خاص و درخشش یاسی",
        "description_en": "Deep velvet purple with asymmetric leaf-cut corners and orchid glow",
        "html": TEMPLATE_AMETHYST_VELVET,
    },
]

TEMPLATE_MAP = {t["id"]: t["html"] for t in TEMPLATES_CATALOG}


def _safe_url(raw_url: str) -> str:
    url = (raw_url or "").strip()
    if not url:
        return "#"
    if url.startswith(("http://", "https://", "mailto:", "tel:", "/")):
        return html.escape(url, quote=True)
    return html.escape(f"https://{url}", quote=True)


def render_links_html(links: List[Dict[str, Any]]) -> str:
    parts = []
    for item in links:
        platform = str(item.get("platform") or "website").lower()
        icon = PLATFORM_ICONS.get(platform, PLATFORM_ICONS["website"])
        label = html.escape(str(item.get("label") or platform.title()))
        href = _safe_url(str(item.get("url") or ""))
        parts.append(
            f'<a class="link-btn" href="{href}" target="_blank" rel="noopener noreferrer">'
            f"{icon}<span>{label}</span></a>"
        )
    return "\n".join(parts)


def render_sections_html(sections: List[Dict[str, Any]]) -> str:
    parts = []
    for sec in sections:
        header = html.escape(str(sec.get("header") or "").strip())
        content_html = str(sec.get("content_html") or "").strip()
        if not header and not content_html:
            continue
        heading_tag = f"<h2>{header}</h2>" if header else ""
        parts.append(
            f'<article class="section-card">{heading_tag}'
            f'<div class="section-body" dir="auto">{content_html}</div></article>'
        )
    return "\n".join(parts)


def render_portfolio_html(portfolio: Dict[str, Any], raw_override_html: str = "") -> str:
    """Hydrate either a pre-existing template, custom HTML, or uploaded HTML with user fields."""
    html_mode = portfolio.get("html_mode", "template")
    template_id = portfolio.get("template_id", "brutalist-grid")

    if html_mode == "upload" and raw_override_html:
        source_html = raw_override_html
    elif html_mode == "custom" and (portfolio.get("custom_html") or "").strip():
        source_html = portfolio["custom_html"]
    else:
        source_html = TEMPLATE_MAP.get(template_id, TEMPLATE_BRUTALIST_GRID)

    user_id = portfolio["user_id"]
    portfolio_id = portfolio.get("id")
    username = portfolio.get("username", f"user_{user_id}")
    has_avatar = bool(portfolio.get("avatar_filename"))
    has_resume = bool(portfolio.get("resume_filename"))

    asset_prefix = (
        f"/users/{user_id}/portfolios/{portfolio_id}" if portfolio_id else f"/users/{user_id}"
    )
    avatar_url = f"{asset_prefix}/avatar" if has_avatar else ""
    avatar_html = (
        f'<img class="avatar" src="{avatar_url}" alt="{html.escape(portfolio.get("full_name") or username)}" />'
        if has_avatar
        else ""
    )
    resume_url = f"{asset_prefix}/resume" if has_resume else ""
    resume_button_html = (
        f'<a class="resume-btn" href="{resume_url}" target="_blank" rel="noopener">PDF Resume / رزومه</a>'
        if has_resume
        else ""
    )

    links = portfolio.get("links")
    if isinstance(links, str):
        links = json.loads(links or "[]")
    sections = portfolio.get("sections")
    if isinstance(sections, str):
        sections = json.loads(sections or "[]")

    open_to_job_badge = (
        '<span class="badge">OPEN TO JOB / آماده به کار</span>'
        if portfolio.get("open_to_job")
        else ""
    )

    replacements = {
        "{{user_id}}": str(user_id),
        "{{username}}": html.escape(str(username)),
        "{{name}}": html.escape(portfolio.get("full_name") or username),
        "{{title}}": html.escape(portfolio.get("title") or ""),
        "{{bio}}": html.escape(portfolio.get("bio") or ""),
        "{{phone}}": html.escape(portfolio.get("phone") or "—"),
        "{{email}}": html.escape(portfolio.get("email") or "—"),
        "{{location}}": html.escape(portfolio.get("location") or "—"),
        "{{avatar_url}}": avatar_url,
        "{{avatar_html}}": avatar_html,
        "{{resume_url}}": resume_url,
        "{{resume_button_html}}": resume_button_html,
        "{{links_html}}": render_links_html(links or []),
        "{{sections_html}}": render_sections_html(sections or []),
        "{{open_to_job_badge}}": open_to_job_badge,
    }

    output = source_html
    for key, val in replacements.items():
        output = output.replace(key, val)

    has_bg_image = bool(portfolio.get("bg_filename"))
    background_url = (
        f"{asset_prefix}/background?v={html.escape(str(portfolio.get('updated_at') or ''), quote=True)}"
        if has_bg_image
        else ""
    )
    return inject_portfolio_background(
        output,
        bg_mode=str(portfolio.get("bg_mode") or "theme"),
        bg_preset=str(portfolio.get("bg_preset") or "geometric-horizon"),
        bg_animation=str(portfolio.get("bg_animation") or "stars"),
        background_url=background_url,
        bg_color=str(portfolio.get("bg_color") or ""),
    )
