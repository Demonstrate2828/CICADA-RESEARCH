#!/usr/bin/env python3
"""Reproducible statistics for a Liber Primus JSON corpus.

Input schema: the community dataset with pages[].page and pages[].indices.
No third-party packages are required.
"""
import argparse
import json
import math
from collections import Counter
from pathlib import Path


def summarize(pages, alphabet_size=29):
    seq = [value for page in pages for value in page["indices"]]
    if not seq:
        raise ValueError("Selected page range contains no runes")
    if any(not isinstance(x, int) or x < 0 or x >= alphabet_size for x in seq):
        raise ValueError("Rune index outside the configured alphabet")
    n = len(seq)
    counts = Counter(seq)
    ioc = sum(c * (c - 1) for c in counts.values()) / (n * (n - 1)) if n > 1 else 0.0
    doublets = sum(a == b for a, b in zip(seq, seq[1:]))
    entropy = -sum((c / n) * math.log2(c / n) for c in counts.values())
    return {
        "pages": [p["page"] for p in pages],
        "page_count": len(pages),
        "symbols": n,
        "symbol_counts": {str(i): counts.get(i, 0) for i in range(alphabet_size)},
        "ioc_times_alphabet": ioc * alphabet_size,
        "adjacent_equal_count": doublets,
        "adjacent_equal_rate": doublets / (n - 1) if n > 1 else 0.0,
        "shannon_entropy_bits": entropy,
        "maximum_entropy_bits": math.log2(alphabet_size),
    }


def self_test():
    sample = [{"page": 0, "indices": [0, 1, 0, 1]}]
    got = summarize(sample, 2)
    assert got["symbols"] == 4
    assert got["adjacent_equal_count"] == 0
    assert abs(got["ioc_times_alphabet"] - 2 / 3) < 1e-12
    assert abs(got["shannon_entropy_bits"] - 1.0) < 1e-12
    print("SELF-TEST: PASS")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="Path to liber_primus.json")
    parser.add_argument("--through-page", type=int, help="Inclusive maximum page number")
    parser.add_argument("--exclude-pages", default="", help="Comma-separated page numbers to omit")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    if not args.input:
        parser.error("--input is required unless --self-test is used")
    data = json.loads(args.input.read_text(encoding="utf-8"))
    pages = sorted(data["pages"], key=lambda p: p["page"])
    excluded = {int(x) for x in args.exclude_pages.split(",") if x.strip()}
    pages = [p for p in pages
             if (args.through_page is None or p["page"] <= args.through_page)
             and p["page"] not in excluded]
    for page in pages:
        if len(page["indices"]) != page["n_runes"]:
            raise ValueError(f"Page {page['page']}: indices/n_runes mismatch")
    result = summarize(pages)
    result["input_file"] = str(args.input)
    result["source_meta"] = data.get("meta", {})
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
