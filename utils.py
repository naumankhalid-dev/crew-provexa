"""
Utility helpers for the AI Interview & Assessment System.
"""

import json
import re
from typing import Any


def parse_crew_result(result: Any, fallback: Any = None) -> Any:
    """
    Robustly parse a CrewAI crew.kickoff() result into a Python dict or list.

    CrewAI >= 1.x returns a `CrewOutput` object, not a plain string.
    LLMs also frequently wrap JSON inside markdown code fences:
        ```json
        { ... }
        ```
    This helper handles all of these cases gracefully.

    Args:
        result: The raw value returned by crew.kickoff().
        fallback: Value to return if parsing fails entirely.

    Returns:
        Parsed Python dict/list, or `fallback` on failure.
    """
    if fallback is None:
        fallback = {}

    # If already a dict or list, return as-is
    if isinstance(result, (dict, list)):
        return result

    # CrewOutput objects expose the LLM text via .raw
    if hasattr(result, "raw"):
        text = result.raw or ""
    else:
        text = str(result)

    text = text.strip()

    if not text:
        return fallback

    # Strip markdown code fences:  ```json ... ```  or  ``` ... ```
    # Try ```json first, then generic ```
    for fence_start in ("```json", "```"):
        if fence_start in text:
            parts = text.split(fence_start, 1)
            if len(parts) == 2:
                inner = parts[1].split("```", 1)[0].strip()
                if inner:
                    text = inner
                    break

    # Direct parse attempt
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Try extracting the first {...} or [...] block from surrounding prose
    match_obj = re.search(r"\{.*\}", text, re.DOTALL)
    match_arr = re.search(r"\[.*\]", text, re.DOTALL)

    # Pick whichever comes first
    candidates = [m for m in [match_obj, match_arr] if m is not None]
    candidates.sort(key=lambda m: m.start())

    for match in candidates:
        try:
            return json.loads(match.group())
        except json.JSONDecodeError:
            continue

    return fallback
