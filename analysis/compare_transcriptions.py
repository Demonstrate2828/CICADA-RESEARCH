#!/usr/bin/env python3
"""Compare two Liber Primus rune transcriptions after documented alias normalization.

The script deliberately compares rune symbols only. It ignores layout marks,
punctuation, whitespace, and line wrapping, so it does not validate page layout.
"""
import argparse
from pathlib import Path

GEMATRIA_RUNES = set("ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ")
ALIASES = {"ᛂ": "ᛄ", "ᛣ": "ᛞ", "ᚡ": "ᚠ"}


def extract(path: Path) -> str:
    raw = path.read_text(encoding="utf-8")
    return "".join(
        ALIASES.get(char, char)
        for char in raw
        if char in GEMATRIA_RUNES or char in ALIASES
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("left", type=Path, help="First transcription file")
    parser.add_argument("right", type=Path, help="Second transcription file")
    args = parser.parse_args()

    left, right = extract(args.left), extract(args.right)
    print(f"left_runes={len(left)}")
    print(f"right_runes={len(right)}")
    if left == right:
        print("normalized_streams_equal=true")
        return

    limit = min(len(left), len(right))
    first = next((i for i in range(limit) if left[i] != right[i]), limit)
    print("normalized_streams_equal=false")
    print(f"first_difference_zero_based={first}")
    print(f"left_at_difference={left[first:first+1]!r}")
    print(f"right_at_difference={right[first:first+1]!r}")
    raise SystemExit(1)


if __name__ == "__main__":
    main()
