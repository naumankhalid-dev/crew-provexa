"""
Utility helpers for the AI Interview & Assessment System.
"""

import json
import re
import os
from typing import Any
import litellm

# ── GROQ API KEY POOL LOADED DYNAMICALLY FROM .ENV ──
def _load_groq_key_pool() -> list:
    keys_str = os.getenv("GROQ_API_KEYS", "")
    keys = [k.strip() for k in keys_str.split(",") if k.strip()]
    single_key = os.getenv("GROQ_API_KEY", "")
    if single_key and single_key not in keys:
        keys.insert(0, single_key.strip())
    return keys if keys else ["gsk_fallback_key"]

GROQ_API_KEYS = _load_groq_key_pool()
_current_groq_key_idx = 0

def get_current_groq_key() -> str:
    global _current_groq_key_idx, GROQ_API_KEYS
    if not GROQ_API_KEYS or GROQ_API_KEYS == ["gsk_fallback_key"]:
        GROQ_API_KEYS = _load_groq_key_pool()
    return GROQ_API_KEYS[_current_groq_key_idx % len(GROQ_API_KEYS)]

def rotate_groq_key() -> str:
    global _current_groq_key_idx, GROQ_API_KEYS
    if not GROQ_API_KEYS or GROQ_API_KEYS == ["gsk_fallback_key"]:
        GROQ_API_KEYS = _load_groq_key_pool()
    _current_groq_key_idx = (_current_groq_key_idx + 1) % len(GROQ_API_KEYS)
    next_key = GROQ_API_KEYS[_current_groq_key_idx]
    os.environ["GROQ_API_KEY"] = next_key
    print(f"[Groq Rotation] 🔄 Rate limit / quota hit. Seamlessly switched to Groq Key #{_current_groq_key_idx + 1} ({next_key[:12]}...)")
    return next_key


def parse_crew_result(result: Any, fallback: Any = None) -> Any:
    """
    Robustly parse a CrewAI crew.kickoff() result into a Python dict or list.
    """
    if fallback is None:
        fallback = {}

    if isinstance(result, (dict, list)):
        return result

    if hasattr(result, "raw"):
        text = result.raw or ""
    else:
        text = str(result)

    text = text.strip()

    if not text:
        return fallback

    for fence_start in ("```json", "```"):
        if fence_start in text:
            parts = text.split(fence_start, 1)
            if len(parts) == 2:
                inner = parts[1].split("```", 1)[0].strip()
                if inner:
                    text = inner
                    break

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    match_obj = re.search(r"\{.*\}", text, re.DOTALL)
    match_arr = re.search(r"\[.*\]", text, re.DOTALL)

    candidates = [m for m in [match_obj, match_arr] if m is not None]
    candidates.sort(key=lambda m: m.start())

    for match in candidates:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            continue

    return fallback


# ── Patch LiteLLM with Automatic Groq Key Rotation on Rate Limits ──
litellm.drop_params = True
_original_litellm_completion = litellm.completion

def _patched_litellm_completion(*args, **kwargs):
    if "messages" in kwargs and isinstance(kwargs["messages"], list):
        for msg in kwargs["messages"]:
            if isinstance(msg, dict):
                msg.pop("cache_breakpoint", None)

    max_retries = len(GROQ_API_KEYS)
    attempts = 0

    while attempts < max_retries:
        try:
            return _original_litellm_completion(*args, **kwargs)
        except Exception as exc:
            err_msg = str(exc).lower()
            is_rate_limit_or_auth = any(
                k in err_msg for k in [
                    "rate_limit", "rate limit", "429", "quota", "badcredentials", 
                    "invalid_api_key", "unauthorized", "authenticationerror", 
                    "resource_exhausted", "exceeded", "limit"
                ]
            )
            model_name = str(kwargs.get("model", "")).lower()
            is_groq = "groq" in model_name or bool(os.getenv("GROQ_API_KEY"))

            if is_groq and is_rate_limit_or_auth and attempts < max_retries - 1:
                attempts += 1
                new_key = rotate_groq_key()
                kwargs["api_key"] = new_key
                os.environ["GROQ_API_KEY"] = new_key
            else:
                raise exc


litellm.completion = _patched_litellm_completion


def get_default_llm(temperature: float = 0.7):
    """
    Returns a crewai.LLM instance.
    Priority: Gemini (primary) → Groq Key Pool (fallback)
    """
    from crewai import LLM
    from config import settings

    # ── Primary: Gemini ──────────────────────────────────────────────────────
    gemini_key = getattr(settings, "GEMINI_API_KEY", None)
    if gemini_key and not gemini_key.startswith("AQ."):
        model_name = (
            settings.GEMINI_MODEL
            if settings.GEMINI_MODEL.startswith("gemini/")
            else f"gemini/{settings.GEMINI_MODEL}"
        )
        try:
            return LLM(
                model=model_name,
                api_key=gemini_key,
                temperature=temperature
            )
        except Exception as e:
            print(f"[LLM] Gemini init failed ({e}), trying Groq fallback...")

    # ── Fallback: Groq Pool ──────────────────────────────────────────────────
    groq_key = get_current_groq_key()
    try:
        return LLM(
            model=f"groq/{settings.GROQ_MODEL}",
            api_key=groq_key,
            temperature=temperature
        )
    except Exception as e:
        print(f"[LLM] Groq init failed ({e}), rotating key...")
        next_key = rotate_groq_key()
        return LLM(
            model=f"groq/{settings.GROQ_MODEL}",
            api_key=next_key,
            temperature=temperature
        )
