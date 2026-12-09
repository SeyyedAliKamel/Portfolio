import base64
import re
from typing import Dict, List

HEX_COLOR_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$")


def _svg_data_uri(svg: str) -> str:
    encoded = base64.b64encode(svg.strip().encode("utf-8")).decode("ascii")
    return f"data:image/svg+xml;base64,{encoded}"


BG_PRESETS: List[Dict[str, str]] = [
    {
        "id": "geometric-horizon",
        "name_fa": "افق هندسی (تیره)",
        "name_en": "Geometric Horizon",
        "svg": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#09090b"/>
      <stop offset="100%" stop-color="#18181b"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#g1)"/>
  <g stroke="#3f3f46" stroke-width="1.5" fill="none" opacity="0.65">
    <circle cx="600" cy="400" r="140"/>
    <circle cx="600" cy="400" r="240"/>
    <circle cx="600" cy="400" r="360"/>
    <circle cx="600" cy="400" r="500"/>
    <line x1="0" y1="400" x2="1200" y2="400"/>
    <line x1="600" y1="0" x2="600" y2="800"/>
    <polygon points="600,80 980,640 220,640" stroke="#71717a"/>
  </g>
</svg>""",
    },
    {
        "id": "sakura-mist",
        "name_fa": "مه شکوفه گیلاس",
        "name_en": "Cherry Blossom Mist",
        "svg": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sk" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff5f7"/>
      <stop offset="50%" stop-color="#ffe4ec"/>
      <stop offset="100%" stop-color="#fbcfe8"/>
    </linearGradient>
    <radialGradient id="b1" cx="0.25" cy="0.3" r="0.45">
      <stop offset="0%" stop-color="#f472b6" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#f472b6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="b2" cx="0.8" cy="0.7" r="0.5">
      <stop offset="0%" stop-color="#ec4899" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#ec4899" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#sk)"/>
  <rect width="1200" height="800" fill="url(#b1)"/>
  <rect width="1200" height="800" fill="url(#b2)"/>
  <g fill="#f472b6" opacity="0.35">
    <ellipse cx="220" cy="180" rx="22" ry="12" transform="rotate(-25 220 180)"/>
    <ellipse cx="940" cy="240" rx="28" ry="14" transform="rotate(35 940 240)"/>
    <ellipse cx="420" cy="610" rx="18" ry="10" transform="rotate(15 420 610)"/>
    <ellipse cx="780" cy="520" rx="24" ry="12" transform="rotate(-40 780 520)"/>
    <ellipse cx="1060" cy="640" rx="20" ry="11" transform="rotate(20 1060 640)"/>
  </g>
</svg>""",
    },
    {
        "id": "cyber-circuit",
        "name_fa": "مدار سایبری",
        "name_en": "Cyber Blueprint",
        "svg": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
  <rect width="1200" height="800" fill="#050b18"/>
  <g stroke="#0e7490" stroke-width="1" opacity="0.35">
    <path d="M0 100 H1200 M0 200 H1200 M0 300 H1200 M0 400 H1200 M0 500 H1200 M0 600 H1200 M0 700 H1200"/>
    <path d="M150 0 V800 M300 0 V800 M450 0 V800 M600 0 V800 M750 0 V800 M900 0 V800 M1050 0 V800"/>
  </g>
  <g stroke="#22d3ee" stroke-width="2.5" fill="none" opacity="0.7">
    <polyline points="80,140 280,140 340,200 620,200"/>
    <polyline points="1120,660 880,660 800,580 520,580"/>
    <polyline points="140,680 340,680 420,520 720,520"/>
    <circle cx="620" cy="200" r="7" fill="#22d3ee"/>
    <circle cx="520" cy="580" r="7" fill="#22d3ee"/>
    <circle cx="720" cy="520" r="7" fill="#38bdf8"/>
  </g>
</svg>""",
    },
    {
        "id": "midnight-peaks",
        "name_fa": "کوه‌های شب",
        "name_en": "Midnight Peaks",
        "svg": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="60%" stop-color="#1e1b4b"/>
      <stop offset="100%" stop-color="#312e81"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#sky)"/>
  <circle cx="920" cy="180" r="64" fill="#e0e7ff" opacity="0.85"/>
  <polygon points="0,560 240,340 480,530 740,290 1020,510 1200,390 1200,800 0,800" fill="#111827" opacity="0.85"/>
  <polygon points="0,650 180,480 420,620 690,430 960,620 1200,490 1200,800 0,800" fill="#090d16"/>
</svg>""",
    },
    {
        "id": "bauhaus-shapes",
        "name_fa": "اشکال باهاوس",
        "name_en": "Bauhaus Canvas",
        "svg": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
  <rect width="1200" height="800" fill="#f7f2e7"/>
  <circle cx="220" cy="220" r="150" fill="#eab308" opacity="0.45"/>
  <rect x="820" y="90" width="260" height="260" fill="#1d4ed8" opacity="0.25"/>
  <polygon points="900,740 1160,740 1030,500" fill="#dc2626" opacity="0.32"/>
  <rect x="90" y="540" width="220" height="160" stroke="#18181b" stroke-width="4" fill="none" opacity="0.28"/>
</svg>""",
    },
    {
        "id": "carbon-waves",
        "name_fa": "امواج کربنی",
        "name_en": "Carbon Waves",
        "svg": """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
  <rect width="1200" height="800" fill="#0a0a0c"/>
  <path d="M0,420 C320,280 560,540 1200,340 L1200,800 L0,800 Z" fill="#141418"/>
  <path d="M0,540 C360,420 740,660 1200,470 L1200,800 L0,800 Z" fill="#1c1c22"/>
  <path d="M0,660 C420,580 820,740 1200,610 L1200,800 L0,800 Z" fill="#27272f"/>
</svg>""",
    },
]

BG_PRESET_MAP: Dict[str, str] = {item["id"]: _svg_data_uri(item["svg"]) for item in BG_PRESETS}

BG_ANIMATIONS: List[Dict[str, str]] = [
    {
        "id": "stars",
        "name_fa": "ستاره‌های چشمک‌زن",
        "name_en": "Twinkling Stars",
        "description_fa": "آسمان شب با ستاره‌های چشمک‌زن و شهاب‌سنگ",
        "description_en": "Deep space sky with multi-depth twinkling stars & shooting star",
        "default_color": "#05070d",
    },
    {
        "id": "aurora",
        "name_fa": "شفق قطبی",
        "name_en": "Northern Auroras",
        "description_fa": "امواج نوری سبز، فیروزه‌ای و بنفش در پس‌زمینه",
        "description_en": "Flowing emerald, cyan, and violet aurora curtains",
        "default_color": "#000000",
    },
    {
        "id": "glows",
        "name_fa": "درخشش‌های رنگی",
        "name_en": "Color Glows",
        "description_fa": "گوی‌های نوری شناور با طیف رنگی ملایم",
        "description_en": "Drifting ambient neon color orbs and soft gradients",
        "default_color": "#0a0910",
    },
    {
        "id": "molecules",
        "name_fa": "مولکول‌های متحرک",
        "name_en": "Animated Molecules",
        "description_fa": "شبکه ذرات و پیوندهای مولکولی متحرک روی بوم",
        "description_en": "Live canvas network of floating nodes and molecular bonds",
        "default_color": "#060913",
    },
    {
        "id": "sakura-petals",
        "name_fa": "بارش شکوفه گیلاس",
        "name_en": "Falling Cherry Blossoms",
        "description_fa": "گلبرگ‌های معلق و آرام ساکورا روی صفحه",
        "description_en": "Gentle drifting cherry blossom petals across the page",
        "default_color": "#fff5f7",
    },
    {
        "id": "particles",
        "name_fa": "ذرات سایبری",
        "name_en": "Cyber Particles",
        "description_fa": "ذرات نوری صعودی و خطوط مدرن تکنولوژیک",
        "description_en": "Rising luminous motes and futuristic grid particles",
        "default_color": "#070b12",
    },
    {
        "id": "coding",
        "name_fa": "تایپ کد نیمه‌شفاف",
        "name_en": "Semi-Transparent Code",
        "description_fa": "نوشته شدن خودکار خطوط کد نیمه‌شفاف در پس‌زمینه",
        "description_en": "Live semi-transparent monospace code typing across the backdrop",
        "default_color": "#080a0f",
    },
    {
        "id": "emojis",
        "name_fa": "بارش ایموجی‌های تصادفی",
        "name_en": "Falling Random Emojis",
        "description_fa": "بارش ایموجی‌های تصادفی و شاد در پس‌زمینه",
        "description_en": "Playful random emojis drifting and rotating down the screen",
        "default_color": "#0b0b10",
    },
    {
        "id": "dvd",
        "name_fa": "لوگوی جهنده DVD",
        "name_en": "Bouncing DVD Logo",
        "description_fa": "انیمیشن نوستالژیک لوگوی DVD با تغییر رنگ در برخورد به لبه‌ها",
        "description_en": "Classic bouncing DVD screensaver changing color on every wall bounce",
        "default_color": "#050507",
    },
]


def get_presets_catalog() -> List[Dict[str, str]]:
    return [
        {
            "id": p["id"],
            "name_fa": p["name_fa"],
            "name_en": p["name_en"],
            "data_uri": BG_PRESET_MAP[p["id"]],
        }
        for p in BG_PRESETS
    ]


def _animation_markup(anim_id: str) -> str:
    if anim_id == "stars":
        return """
<style>
  #portfolio-bg-layer {
    background: radial-gradient(ellipse at bottom, #111827 0%, #05070d 100%);
  }
  .pbg-star {
    position: absolute; border-radius: 999px !important; background: #ffffff;
    animation: pbg-twinkle var(--dur, 3s) ease-in-out infinite alternate;
  }
  .pbg-shoot {
    position: absolute; top: 15%; left: -10%; width: 140px; height: 2px;
    background: linear-gradient(90deg, transparent, #e0f2fe, #ffffff);
    transform: rotate(22deg); animation: pbg-shoot 7s ease-in-out infinite;
  }
  @keyframes pbg-twinkle { 0% { opacity: 0.15; transform: scale(0.8); } 100% { opacity: 0.95; transform: scale(1.25); } }
  @keyframes pbg-shoot { 0%, 72% { transform: translate(-10vw, -5vh) rotate(22deg); opacity: 0; } 80% { opacity: 1; } 100% { transform: translate(115vw, 48vh) rotate(22deg); opacity: 0; } }
</style>
<div id="portfolio-bg-layer">
  <div class="pbg-shoot"></div>
</div>
<script>
(function(){
  var l = document.getElementById('portfolio-bg-layer');
  if (!l) return;
  for (var i = 0; i < 65; i++) {
    var s = document.createElement('span');
    s.className = 'pbg-star';
    var sz = (i % 3) + 1.5;
    s.style.width = sz + 'px'; s.style.height = sz + 'px';
    s.style.left = ((i * 37) % 100) + '%';
    s.style.top = ((i * 53) % 100) + '%';
    s.style.setProperty('--dur', (2 + (i % 5) * 0.7) + 's');
    s.style.animationDelay = ((i % 7) * 0.4) + 's';
    l.appendChild(s);
  }
})();
</script>"""

    if anim_id == "aurora":
        return """
<style>
  #portfolio-bg-layer { background: #000000; overflow: hidden; }
  .pbg-aur {
    position: absolute; left: -15%; width: 130%; height: 30%;
    filter: blur(48px); opacity: 0.65; mix-blend-mode: screen;
    border-radius: 50% 50% 45% 55% !important;
  }
  .pbg-aur-1 {
    top: 6%;
    background: linear-gradient(95deg, transparent 5%, rgba(16,185,129,0.85) 30%, rgba(34,211,238,0.85) 55%, rgba(139,92,246,0.55) 78%, transparent 95%);
    animation: pbg-a1 13s ease-in-out infinite alternate;
  }
  .pbg-aur-2 {
    top: 22%;
    height: 24%;
    background: linear-gradient(105deg, transparent 10%, rgba(52,211,153,0.7) 28%, rgba(6,182,212,0.8) 52%, rgba(168,85,247,0.6) 74%, transparent 92%);
    animation: pbg-a2 17s ease-in-out infinite alternate;
  }
  .pbg-aur-3 {
    top: 42%;
    height: 20%;
    opacity: 0.4;
    background: linear-gradient(85deg, transparent 15%, rgba(16,185,129,0.65) 45%, rgba(56,189,248,0.6) 70%, transparent 90%);
    animation: pbg-a1 21s ease-in-out infinite alternate-reverse;
  }
  @keyframes pbg-a1 {
    0% { transform: translate(-6%, -2%) skewX(-12deg) scaleY(0.92); }
    50% { transform: translate(4%, 4%) skewX(8deg) scaleY(1.1); }
    100% { transform: translate(8%, -3%) skewX(-6deg) scaleY(1); }
  }
  @keyframes pbg-a2 {
    0% { transform: translate(7%, 3%) skewX(10deg) scaleY(1.05); }
    100% { transform: translate(-7%, -4%) skewX(-10deg) scaleY(0.9); }
  }
</style>
<div id="portfolio-bg-layer">
  <div class="pbg-aur pbg-aur-1"></div>
  <div class="pbg-aur pbg-aur-2"></div>
  <div class="pbg-aur pbg-aur-3"></div>
</div>"""

    if anim_id == "glows":
        return """
<style>
  #portfolio-bg-layer { background: #0a0910; overflow: hidden; }
  .pbg-orb { position: absolute; border-radius: 999px !important; filter: blur(75px); opacity: 0.52; }
  .pbg-o1 { width: 420px; height: 420px; top: -60px; left: -60px; background: #ec4899; animation: pbg-orb1 14s ease-in-out infinite alternate; }
  .pbg-o2 { width: 460px; height: 460px; bottom: -80px; right: -60px; background: #3b82f6; animation: pbg-orb2 16s ease-in-out infinite alternate; }
  .pbg-o3 { width: 340px; height: 340px; top: 38%; left: 38%; background: #f59e0b; opacity: 0.36; animation: pbg-orb1 19s ease-in-out infinite alternate-reverse; }
  @keyframes pbg-orb1 { 0% { transform: translate(0, 0) scale(1); } 100% { transform: translate(90px, 70px) scale(1.18); } }
  @keyframes pbg-orb2 { 0% { transform: translate(0, 0) scale(1.05); } 100% { transform: translate(-95px, -60px) scale(0.92); } }
</style>
<div id="portfolio-bg-layer">
  <div class="pbg-orb pbg-o1"></div>
  <div class="pbg-orb pbg-o2"></div>
  <div class="pbg-orb pbg-o3"></div>
</div>"""

    if anim_id == "molecules":
        return """
<style>
  #portfolio-bg-layer { background: radial-gradient(circle at center, #0f172a 0%, #060913 100%); }
  #pbg-mol-canvas { width: 100%; height: 100%; display: block; }
</style>
<div id="portfolio-bg-layer"><canvas id="pbg-mol-canvas"></canvas></div>
<script>
(function(){
  var c = document.getElementById('pbg-mol-canvas');
  if (!c) return;
  var ctx = c.getContext('2d');
  var w, h, nodes = [];
  function resize(){ w = c.width = window.innerWidth; h = c.height = window.innerHeight; }
  resize(); window.addEventListener('resize', resize);
  for (var i = 0; i < 42; i++) {
    nodes.push({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.9, vy: (Math.random() - 0.5) * 0.9,
      r: 2.2 + (i % 3)
    });
  }
  function step(){
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.8)'; ctx.fill();
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j];
        var dx = a.x - b.x, dy = a.y - b.y;
        var d = Math.sqrt(dx*dx + dy*dy);
        if (d < 145) {
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = 'rgba(56, 189, 248, ' + (0.35 * (1 - d / 145)) + ')';
          ctx.lineWidth = 1; ctx.stroke();
        }
      }
    }
    requestAnimationFrame(step);
  }
  step();
})();
</script>"""

    if anim_id == "sakura-petals":
        return """
<style>
  #portfolio-bg-layer { background: linear-gradient(160deg, #fff5f7 0%, #ffe4ec 60%, #fdf2f8 100%); overflow: hidden; }
  .pbg-petal {
    position: absolute; top: -30px; width: 15px; height: 19px;
    background: radial-gradient(circle at 30% 30%, #fbcfe8, #f472b6);
    border-radius: 80% 0 80% 20% !important; opacity: 0.72;
    animation: pbg-fall linear infinite;
  }
  @keyframes pbg-fall {
    0% { transform: translateY(-20px) rotate(0deg) translateX(0); opacity: 0; }
    15% { opacity: 0.75; }
    85% { opacity: 0.65; }
    100% { transform: translateY(108vh) rotate(330deg) translateX(40px); opacity: 0; }
  }
</style>
<div id="portfolio-bg-layer"></div>
<script>
(function(){
  var l = document.getElementById('portfolio-bg-layer');
  if (!l) return;
  for (var i = 0; i < 18; i++) {
    var p = document.createElement('span');
    p.className = 'pbg-petal';
    p.style.left = ((i * 23) % 98) + '%';
    p.style.animationDuration = (9 + (i % 6) * 1.4) + 's';
    p.style.animationDelay = ((i % 7) * 0.9) + 's';
    l.appendChild(p);
  }
})();
</script>"""

    if anim_id == "coding":
        return """
<style>
  #portfolio-bg-layer {
    background: #080a0f; overflow: hidden; padding: 28px;
    font-family: 'JetBrains Mono', monospace;
  }
  #pbg-code-pre {
    display: inline; margin: 0; white-space: pre-wrap; word-break: break-word;
    font-size: 15px; font-weight: 600; line-height: 1.85;
    color: rgba(110, 231, 183, 0.56);
    text-shadow: 0 0 10px rgba(52, 211, 153, 0.22);
  }
  .pbg-cursor {
    display: inline-block; width: 9px; height: 17px; vertical-align: text-bottom; margin-inline-start: 3px;
    background: rgba(56, 189, 248, 0.85);
    animation: pbg-blink 0.8s steps(1) infinite;
  }
  @keyframes pbg-blink { 0%, 50% { opacity: 1; } 51%, 100% { opacity: 0; } }
</style>
<div id="portfolio-bg-layer"><pre id="pbg-code-pre"></pre><span class="pbg-cursor"></span></div>
<script>
(function(){
  var el = document.getElementById('pbg-code-pre');
  if (!el) return;
  var snippets = [
    "async function deployPortfolio(user) {\\n  const bundle = await buildHTML(user.sections);\\n  return await publish('/users/' + user.id + '/portfolio', bundle);\\n}\\n\\n",
    "@app.get('/users/{user_id}/portfolio')\\ndef render_profile(user_id: int):\\n    data = load_from_sqlite(user_id)\\n    return HTMLResponse(hydrate(data))\\n\\n",
    "const theme = { radius: '0px', contrast: 'high', mode: 'semi-brutalist' };\\nexport const renderLinks = (links) => links.map(icon => `<a href='${icon.url}'></a>`);\\n\\n"
  ];
  var text = snippets.join('') + snippets.join('');
  var idx = 120;
  el.textContent = text.slice(0, idx);
  setInterval(function(){
    idx++;
    if (idx > text.length) idx = 0;
    el.textContent = text.slice(0, idx);
  }, 32);
})();
</script>"""

    if anim_id == "emojis":
        return """
<style>
  #portfolio-bg-layer { background: #0b0b10; overflow: hidden; }
  .pbg-emoji {
    position: absolute; top: -48px; opacity: 0.85; user-select: none;
    filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.45));
    animation: pbg-efall linear infinite;
  }
  @keyframes pbg-efall {
    0% { transform: translateY(-48px) rotate(0deg); opacity: 0; }
    10% { opacity: 0.88; }
    90% { opacity: 0.82; }
    100% { transform: translateY(112vh) rotate(320deg); opacity: 0; }
  }
</style>
<div id="portfolio-bg-layer"></div>
<script>
(function(){
  var l = document.getElementById('portfolio-bg-layer');
  if (!l) return;
  var pool = ['🚀','💻','✨','🎨','🔥','⚡','🌙','💎','🎧','🌸','🍌','👾','☕','📚'];
  for (var i = 0; i < 38; i++) {
    var s = document.createElement('span');
    s.className = 'pbg-emoji';
    s.textContent = pool[Math.floor(Math.random() * pool.length)];
    s.style.left = ((i * 17 + 3) % 95) + '%';
    s.style.fontSize = (24 + (i % 4) * 7) + 'px';
    s.style.animationDuration = (6.5 + (i % 5) * 1.3) + 's';
    s.style.animationDelay = (-(i * 0.48)) + 's';
    l.appendChild(s);
  }
})();
</script>"""

    if anim_id == "dvd":
        return """
<style>
  #portfolio-bg-layer { background: #050507; overflow: hidden; }
  #pbg-dvd {
    position: absolute; width: 126px; height: 58px;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    border: 3px solid currentColor; font-family: 'JetBrains Mono', monospace;
    font-weight: 800; letter-spacing: 0.08em; opacity: 0.72;
  }
  #pbg-dvd .big { font-size: 26px; line-height: 1; font-style: italic; }
  #pbg-dvd .sub { font-size: 9px; border-top: 2px solid currentColor; padding-top: 2px; margin-top: 2px; width: 82%; text-align: center; }
</style>
<div id="portfolio-bg-layer">
  <div id="pbg-dvd"><span class="big">DVD</span><span class="sub">VIDEO</span></div>
</div>
<script>
(function(){
  var box = document.getElementById('pbg-dvd');
  if (!box) return;
  var colors = ['#38bdf8','#f472b6','#facc15','#4ade80','#fb923c','#c084fc','#f87171'];
  var ci = 0;
  var x = 40, y = 40, vx = 2.4, vy = 1.9;
  box.style.color = colors[0];
  function tick(){
    var w = window.innerWidth - 126;
    var h = window.innerHeight - 58;
    x += vx; y += vy;
    var hit = false;
    if (x <= 0) { x = 0; vx = Math.abs(vx); hit = true; }
    else if (x >= w) { x = Math.max(0, w); vx = -Math.abs(vx); hit = true; }
    if (y <= 0) { y = 0; vy = Math.abs(vy); hit = true; }
    else if (y >= h) { y = Math.max(0, h); vy = -Math.abs(vy); hit = true; }
    if (hit) {
      ci = (ci + 1) % colors.length;
      box.style.color = colors[ci];
    }
    box.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    requestAnimationFrame(tick);
  }
  tick();
})();
</script>"""

    # particles (default animation fallback)
    return """
<style>
  #portfolio-bg-layer {
    background: #070b12;
    background-image: linear-gradient(to right, rgba(163,230,53,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(163,230,53,0.06) 1px, transparent 1px);
    background-size: 36px 36px; overflow: hidden;
  }
  .pbg-mote {
    position: absolute; bottom: -20px; width: 5px; height: 5px;
    background: #a3e635; opacity: 0.65;
    animation: pbg-rise linear infinite;
  }
  @keyframes pbg-rise {
    0% { transform: translateY(0) scale(0.8); opacity: 0; }
    20% { opacity: 0.75; }
    100% { transform: translateY(-110vh) scale(1.3); opacity: 0; }
  }
</style>
<div id="portfolio-bg-layer"></div>
<script>
(function(){
  var l = document.getElementById('portfolio-bg-layer');
  if (!l) return;
  for (var i = 0; i < 32; i++) {
    var m = document.createElement('span');
    m.className = 'pbg-mote';
    m.style.left = ((i * 31) % 98) + '%';
    m.style.animationDuration = (6 + (i % 5) * 1.5) + 's';
    m.style.animationDelay = ((i % 8) * 0.6) + 's';
    l.appendChild(m);
  }
})();
</script>"""


def inject_portfolio_background(
    rendered_html: str,
    bg_mode: str,
    bg_preset: str,
    bg_animation: str,
    background_url: str = "",
    bg_color: str = "",
) -> str:
    """Overlay a static preset image, uploaded background image, or animated background layer."""
    if not bg_mode or bg_mode == "theme":
        return rendered_html

    layer_html = ""
    if bg_mode == "preset":
        data_uri = BG_PRESET_MAP.get(bg_preset) or BG_PRESET_MAP["geometric-horizon"]
        layer_html = f"""
<style>
  #portfolio-bg-layer {{
    background-image: url("{data_uri}");
    background-size: cover; background-position: center; background-repeat: no-repeat;
  }}
</style>
<div id="portfolio-bg-layer"></div>"""
    elif bg_mode == "upload" and background_url:
        layer_html = f"""
<style>
  #portfolio-bg-layer {{
    background-image: linear-gradient(rgba(8, 8, 12, 0.32), rgba(8, 8, 12, 0.32)), url("{background_url}");
    background-size: cover; background-position: center; background-repeat: no-repeat;
  }}
</style>
<div id="portfolio-bg-layer"></div>"""
    elif bg_mode == "animation":
        anim_key = bg_animation or "stars"
        layer_html = _animation_markup(anim_key)
        clean_color = (bg_color or "").strip()
        if clean_color and HEX_COLOR_RE.match(clean_color):
            prop = "background-color" if anim_key == "particles" else "background"
            layer_html += f"\n<style>#portfolio-bg-layer {{ {prop}: {clean_color} !important; }}</style>"
    else:
        return rendered_html

    base_css = """
<style>
  html, body { background: transparent !important; background-image: none !important; }
  #portfolio-bg-layer { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
  body > *:not(#portfolio-bg-layer):not(script):not(style) { position: relative; z-index: 1; }
</style>"""

    injection = f"{base_css}\n{layer_html}\n"
    if "</body>" in rendered_html:
        return rendered_html.replace("</body>", f"{injection}</body>", 1)
    return rendered_html + injection
