#!/usr/bin/env python3
"""Ensure every Don’t Wait — Celebrate CTA matches the home slide 06 copy."""

from __future__ import annotations

import sys
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CANONICAL = ROOT / "src/partials/shared/slide-06-dont-wait-celebrate.html"
TARGET_FILES = [
    ROOT / "menu.html",
    ROOT / "src/pages/menu.html",
    ROOT / "src/pages/menu copy.html",
    ROOT / "src/pages/news.html",
    ROOT / "src/partials/shared/cta-dont-wait.html",
]

if not CANONICAL.exists():
    sys.exit(f"Canonical slide not found at {CANONICAL}")

canonical_text = textwrap.dedent(CANONICAL.read_text(encoding="utf-8")).strip()
if not canonical_text:
    sys.exit("Canonical slide is empty")
canonical_lines = canonical_text.splitlines()
NEEDLE = "Don’t Wait — Celebrate!"
CLOSING_TAG = "</section>"


def format_replacement(indent: str) -> str:
    return "\n".join(f"{indent}{line}" if line else indent for line in canonical_lines)


def replace_section(text: str) -> tuple[str, int]:
    needle_idx = text.find(NEEDLE)
    if needle_idx == -1:
        return text, 0
    section_start = text.rfind("<section", 0, needle_idx)
    if section_start == -1:
        return text, 0
    section_end = text.find(CLOSING_TAG, needle_idx)
    if section_end == -1:
        return text, 0
    section_end += len(CLOSING_TAG)

    prefix = text[:section_start]
    newline_idx = prefix.rfind("\n")
    if newline_idx >= 0:
        head = prefix[: newline_idx + 1]
        indent = prefix[newline_idx + 1 :]
    else:
        head = ""
        indent = ""

    replacement = format_replacement(indent)
    return head + replacement + text[section_end:], 1


def main() -> None:
    updated = []
    for candidate in TARGET_FILES:
        if not candidate.exists():
            print(f"Skipping missing file: {candidate}")
            continue
        original = candidate.read_text(encoding="utf-8")
        result, count = replace_section(original)
        if count == 0:
            print(f"No Don’t Wait — Celebrate block found in {candidate}")
            continue
        if result == original:
            continue
        candidate.write_text(result, encoding="utf-8")
        updated.append(candidate)
        print(f"Synced canonical slide into {candidate}")

    if not updated:
        print("Nothing to update — every Don’t Wait — Celebrate block already matches the canonical slide.")


if __name__ == "__main__":
    main()
