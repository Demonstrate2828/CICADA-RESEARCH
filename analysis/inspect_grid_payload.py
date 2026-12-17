#!/usr/bin/env python3
"""Independent sanity checks for a supplied 256-byte pp49-51 payload.

Usage:
    python analysis/inspect_grid_payload.py path/to/canon_256.hex

This verifies the published byte stream's checksum and basic statistics. It does
not independently transcribe the manuscript's 256 glyph pairs from page images.
"""
from __future__ import annotations

import argparse
import hashlib
import math
from collections import Counter
from pathlib import Path

EXPECTED_SHA256 = "3b9b07d9a26e6d55c432d94d2661fdff3c2b348daed06821f2bdb23184a4b290"


def longest_printable_run(data: bytes) -> int:
    best = current = 0
    for value in data:
        if 32 <= value <= 126:
            current += 1
            best = max(best, current)
        else:
            current = 0
    return best


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("hex_file", type=Path)
    args = parser.parse_args()

    raw = "".join(args.hex_file.read_text(encoding="ascii").split())
    if len(raw) != 512:
        raise SystemExit(f"expected 512 hex characters, got {len(raw)}")
    try:
        data = bytes.fromhex(raw)
    except ValueError as exc:
        raise SystemExit(f"invalid hex input: {exc}") from exc
    if len(data) != 256:
        raise SystemExit(f"expected 256 bytes, got {len(data)}")

    digest = hashlib.sha256(data).hexdigest()
    counts = Counter(data)
    entropy = -sum((n / len(data)) * math.log2(n / len(data))
                   for n in counts.values())
    printable = sum(32 <= value <= 126 for value in data)

    print(f"bytes={len(data)}")
    print(f"sha256={digest}")
    print(f"matches_published_sha256={digest == EXPECTED_SHA256}")
    print(f"distinct_byte_values={len(counts)}")
    print(f"shannon_entropy_bits_per_byte={entropy:.12f}")
    print(f"ascii_printable={printable}/256 ({printable / 256:.6%})")
    print(f"longest_ascii_printable_run={longest_printable_run(data)}")
    print(f"big_endian_integer_even={data[-1] % 2 == 0}")
    print(f"last_byte=0x{data[-1]:02x}")

    if digest != EXPECTED_SHA256:
        raise SystemExit("checksum mismatch: do not interpret this as canonical")


if __name__ == "__main__":
    main()
