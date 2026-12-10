import json
import re
import urllib.error
import urllib.parse
import urllib.request
from typing import List, Tuple
from fastapi import APIRouter, Depends, HTTPException

from ..auth import get_current_user
from ..config import get_gemini_api_key, get_gemini_model
from ..models import AiAssistRequest, AiAssistResponse

router = APIRouter(prefix="/api/ai", tags=["ai"])

FALLBACK_FLASH_LITE_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.1-flash-lite",
]

PORTFOLIO_PLACEHOLDERS = [
    "{{name}}",
    "{{title}}",
    "{{bio}}",
    "{{phone}}",
    "{{email}}",
    "{{location}}",
    "{{avatar_html}}",
    "{{avatar_url}}",
    "{{resume_button_html}}",
    "{{resume_url}}",
    "{{links_html}}",
    "{{sections_html}}",
    "{{open_to_job_badge}}",
    "{{username}}",
    "{{user_id}}",
]

FENCE_RE = re.compile(r"^\s*```[a-zA-Z0-9_-]*\s*\n?(.*?)\n?```\s*$", re.DOTALL)


def _strip_code_fences(raw: str) -> str:
    text = (raw or "").strip()
    match = FENCE_RE.match(text)
    if match:
        return match.group(1).strip()
    return text


def _candidate_models() -> List[str]:
    primary = get_gemini_model()
    seen = []
    for name in [primary, *FALLBACK_FLASH_LITE_MODELS]:
        if name and name not in seen:
            seen.append(name)
    return seen


def _call_gemini(
    system_instruction: str,
    user_prompt: str,
    *,
    json_mode: bool = False,
    temperature: float = 0.5,
) -> Tuple[str, str]:
    api_key = get_gemini_api_key()
    if not api_key:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY is not configured on the server")

    payload = {
        "systemInstruction": {"parts": [{"text": system_instruction}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {
            "temperature": temperature,
            "maxOutputTokens": 4096,
        },
    }
    if json_mode:
        payload["generationConfig"]["responseMimeType"] = "application/json"

    encoded_body = json.dumps(payload).encode("utf-8")
    last_error = "Gemini request failed"

    for model in _candidate_models():
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{urllib.parse.quote(model, safe='')}:generateContent?key={urllib.parse.quote(api_key, safe='')}"
        )
        req = urllib.request.Request(
            url,
            data=encoded_body,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=35) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="replace")
            try:
                err_msg = json.loads(err_body).get("error", {}).get("message", err_body)
            except Exception:
                err_msg = err_body
            last_error = f"{model} HTTP {exc.code}: {err_msg[:220]}"
            if exc.code in (404, 429, 500, 503):
                continue
            raise HTTPException(status_code=502, detail=f"AI request failed: {err_msg[:220]}")
        except Exception as exc:
            last_error = f"{model} error: {type(exc).__name__}"
            continue

        candidates = data.get("candidates") or []
        if not candidates:
            last_error = f"{model}: empty response"
            continue
        parts = (candidates[0].get("content") or {}).get("parts") or []
        text_out = "".join(str(p.get("text") or "") for p in parts).strip()
        if text_out:
            return text_out, model
        last_error = f"{model}: no text output"

    raise HTTPException(status_code=502, detail=f"AI service unavailable: {last_error}")


def _build_profile_summary(payload: AiAssistRequest) -> str:
    ctx = payload.profile_context or {}
    lines = []
    for k in ("full_name", "title", "bio", "location", "email"):
        v = str(ctx.get(k) or "").strip()
        if v:
            lines.append(f"- {k}: {v}")
    return "\n".join(lines) if lines else "(no profile metadata filled yet)"


def _run_text_assist(payload: AiAssistRequest) -> AiAssistResponse:
    lang_label = "Persian (Farsi)" if payload.language == "fa" else "English"
    need_header = payload.action == "generate" and not payload.section_header.strip()

    action_rules = {
        "generate": f"Write a compelling portfolio section in {lang_label} based on the user's request.",
        "improve": f"Rewrite and polish the existing HTML content to sound stronger, clearer, and more professional in its language (default {lang_label} if unclear).",
        "shorten": "Condense the existing HTML content while keeping key achievements and meaning.",
        "expand": "Expand the existing HTML content with concrete detail and scannable bullet points.",
        "fix_grammar": "Fix spelling, punctuation, and grammar in the existing HTML without changing its meaning or structure.",
        "translate_en": "Translate the existing HTML content into natural, fluent English.",
        "translate_fa": "Translate the existing HTML content into natural, fluent Persian (Farsi).",
    }
    task_instruction = action_rules.get(
        payload.action,
        f"Transform the existing HTML content according to the user instruction in {lang_label}.",
    )

    if need_header:
        sys_prompt = (
            "You are an expert portfolio copywriter embedded in a Tiptap rich-text editor. "
            "Allowed HTML tags inside 'html': <p>, <h2>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <u>, <s>, <blockquote>, <code>, <a>. "
            "Return valid JSON ONLY with exact keys: {\"header\": \"short section title\", \"html\": \"<p>...</p>\"}. "
            "Do not include markdown fences or extra keys."
        )
    else:
        sys_prompt = (
            "You are an expert portfolio copywriter embedded in a Tiptap rich-text editor. "
            "Return ONLY valid clean HTML fragments using tags: <p>, <h2>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <u>, <s>, <blockquote>, <code>, <a>. "
            "Do NOT wrap output in markdown code blocks, and do NOT include <html>, <head>, or <body> tags or explanations."
        )

    user_msg = (
        f"Task: {task_instruction}\n"
        f"Section Header: {payload.section_header or '(none)'}\n"
        f"User Prompt: {payload.prompt or '(use the quick action above)'}\n\n"
        f"User Profile Context:\n{_build_profile_summary(payload)}\n\n"
        f"Current Section HTML:\n{payload.current_content or '<p></p>'}"
    )

    raw_out, model_used = _call_gemini(
        sys_prompt, user_msg, json_mode=need_header, temperature=0.55
    )

    if need_header:
        try:
            parsed = json.loads(_strip_code_fences(raw_out))
            html_res = _strip_code_fences(str(parsed.get("html") or "")).strip()
            header_res = str(parsed.get("header") or "").strip()
            if html_res:
                return AiAssistResponse(
                    result=html_res,
                    suggested_header=header_res,
                    model_used=model_used,
                )
        except Exception:
            pass

    return AiAssistResponse(
        result=_strip_code_fences(raw_out) or "<p></p>",
        suggested_header="",
        model_used=model_used,
    )


def _run_code_assist(payload: AiAssistRequest) -> AiAssistResponse:
    lang_hint = "Persian / RTL-friendly (`dir=\"auto\"`)" if payload.language == "fa" else "English / bilingual (`dir=\"auto\"`)"
    placeholders_str = ", ".join(PORTFOLIO_PLACEHOLDERS)

    action_rules = {
        "generate": (
            f"Create a complete, visually striking, responsive single-file HTML5 + <style> portfolio template ({lang_hint}) "
            "matching the user's request."
        ),
        "modify": "Modify the existing HTML/CSS code strictly according to the user's prompt while keeping existing content and structure intact where appropriate.",
        "beautify_css": "Upgrade the visual design, typography, spacing, responsiveness (@media queries), and CSS polish of the existing HTML template.",
        "fix_html": "Fix syntax errors, unclosed tags, broken CSS rules, and RTL/LTR directionality bugs (`dir=\"auto\"`) in the existing HTML code.",
    }
    task_instruction = action_rules.get(
        payload.action,
        "Generate or update the portfolio HTML/CSS code according to the user's prompt.",
    )

    sys_prompt = (
        "You are an expert frontend & CSS engineer embedded inside a live HTML portfolio builder. "
        "Your output is rendered directly in the user's portfolio page using simple string token replacement. "
        f"IMPORTANT: Preserve/use these exact template tokens where relevant so user data populates dynamically: {placeholders_str}. "
        "Include Google Fonts (`Vazirmatn` + `Inter` + `JetBrains Mono`) and clean responsive CSS inside <style>. "
        "Return ONLY the raw complete HTML document (starting with <!DOCTYPE html>) or HTML code. "
        "Do NOT wrap your reply in ```html markdown fences or add explanations."
    )

    user_msg = (
        f"Task: {task_instruction}\n"
        f"User Prompt: {payload.prompt or '(apply the requested code action cleanly)'}\n\n"
        f"User Profile Context:\n{_build_profile_summary(payload)}\n\n"
        f"Current HTML Code:\n{payload.current_content or '(empty editor — create a fresh <!DOCTYPE html> portfolio template)'}"
    )

    raw_out, model_used = _call_gemini(sys_prompt, user_msg, json_mode=False, temperature=0.45)
    cleaned = _strip_code_fences(raw_out)
    return AiAssistResponse(result=cleaned, suggested_header="", model_used=model_used)


@router.get("/status")
def ai_status(_user: dict = Depends(get_current_user)):
    return {
        "configured": bool(get_gemini_api_key()),
        "model": get_gemini_model(),
        "fallback_models": FALLBACK_FLASH_LITE_MODELS,
    }


@router.post("/assist", response_model=AiAssistResponse)
def ai_assist(payload: AiAssistRequest, _user: dict = Depends(get_current_user)):
    if payload.mode == "text":
        return _run_text_assist(payload)
    return _run_code_assist(payload)
