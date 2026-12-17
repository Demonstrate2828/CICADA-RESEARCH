#!/usr/bin/env python3
"""EXP-012: multiscale U86 block-rate test against the Round 44 site-matched null.

Requires the upstream rune corpus as a local UTF-8 file. No third-party packages.
The surrogate preserves the rune histogram and uses the Round 44 site_matched_shuffle
repair logic; xorshift32 supplies deterministic random draws (not CPython's RNG).
"""
import argparse
import math
from pathlib import Path

RUNES = "ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ"
RUNE_TO_IDX = {r: i for i, r in enumerate(RUNES)}
N_EXPECTED, K_EXPECTED = 12956, 86
WIDTHS = (250, 500, 1000, 2000)
DRAWS_DEFAULT, SEED = 1000, 3301


class XorShift32:
    def __init__(self, seed):
        self.state = seed & 0xFFFFFFFF or 1

    def random(self):
        x = self.state
        x ^= (x << 13) & 0xFFFFFFFF
        x ^= x >> 17
        x ^= (x << 5) & 0xFFFFFFFF
        self.state = x & 0xFFFFFFFF
        return self.state / 4294967296.0

    def randrange(self, n):
        return int(self.random() * n)

    def shuffle(self, values):
        for i in range(len(values) - 1, 0, -1):
            j = self.randrange(i + 1)
            values[i], values[j] = values[j], values[i]


def load_u86(path):
    raw = Path(path).read_text(encoding="utf-8")
    segments = [s for s in raw.split("%")
                if any(ch in RUNE_TO_IDX for ch in s)][:55]
    x = [RUNE_TO_IDX[ch] for segment in segments for ch in segment
         if ch in RUNE_TO_IDX]
    if len(x) != N_EXPECTED:
        raise ValueError(f"expected {N_EXPECTED} U-stream runes, got {len(x)}")
    p = [i for i in range(len(x) - 1) if x[i] == x[i + 1]]
    if len(p) != K_EXPECTED:
        raise ValueError(f"expected {K_EXPECTED} doublet sites, got {len(p)}")
    return x, p


def matched_sites(source, target, seed):
    """Round 44 B3 site_matched_shuffle, with deterministic xorshift32 RNG."""
    rng = XorShift32(seed)
    while True:
        y = source.copy()
        rng.shuffle(y)
        bad = [i for i in range(len(y) - 1) if y[i] == y[i + 1]]
        passes = 0
        while len(bad) > target and passes < 200000:
            passes += 1
            i = bad[rng.randrange(len(bad))]
            j = 0
            for _ in range(60):
                j = 2 + rng.randrange(len(y) - 4)
                if abs(j - i) < 3:
                    continue
                a, b = y[i + 1], y[j]
                right = y[i + 2] if i + 2 < len(y) else None
                if (b != y[i] and b != right and a != y[j - 1]
                        and a != y[j + 1] and a != b):
                    y[i + 1], y[j] = b, a
                    break
            lo = max(0, min(i, j) - 2)
            hi = min(len(y) - 1, max(i, j) + 2)
            bad = [k for k in bad
                   if not (lo <= k <= hi) and y[k] == y[k + 1]]
            bad += [k for k in range(lo, hi) if y[k] == y[k + 1]]
            bad = sorted(set(bad))
        sites = [i for i in range(len(y) - 1) if y[i] == y[i + 1]]
        if len(sites) == target:
            return sites


def block_metrics(positions, n_total):
    out = {}
    max_z, max_disp = 0.0, 0.0
    p = K_EXPECTED / n_total
    for width in WIDTHS:
        n_blocks = math.ceil(n_total / width)
        counts = [0] * n_blocks
        for pos in positions:
            counts[pos // width] += 1
        chi2, zmax = 0.0, 0.0
        for b, count in enumerate(counts):
            length = min(width, n_total - b * width)
            mu = K_EXPECTED * length / n_total
            variance = mu * (1.0 - p)
            chi2 += (count - mu) ** 2 / mu
            zmax = max(zmax, abs(count - mu) / math.sqrt(variance))
        dispersion = chi2 / (n_blocks - 1)
        out[width] = {"counts": counts, "max_abs_z": zmax,
                      "dispersion": dispersion}
        max_z = max(max_z, zmax)
        max_disp = max(max_disp, dispersion)
    return {"by_width": out, "max_abs_z": max_z, "max_dispersion": max_disp}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--corpus", required=True,
                        help="path to upstream liber-primus/data/krisyotam_runes.txt")
    parser.add_argument("--draws", type=int, default=DRAWS_DEFAULT)
    args = parser.parse_args()
    x, observed_sites = load_u86(args.corpus)
    observed = block_metrics(observed_sites, len(x))
    exceed_z = exceed_disp = 0
    per_width = {w: {"z": 0, "disp": 0} for w in WIDTHS}
    for draw in range(args.draws):
        positions = matched_sites(x, K_EXPECTED, SEED + draw)
        result = block_metrics(positions, len(x))
        exceed_z += result["max_abs_z"] >= observed["max_abs_z"]
        exceed_disp += result["max_dispersion"] >= observed["max_dispersion"]
        for w in WIDTHS:
            per_width[w]["z"] += (result["by_width"][w]["max_abs_z"]
                                  >= observed["by_width"][w]["max_abs_z"])
            per_width[w]["disp"] += (result["by_width"][w]["dispersion"]
                                     >= observed["by_width"][w]["dispersion"])
    addone = lambda k: (k + 1) / (args.draws + 1)
    print(f"stream={len(x)}; sites={len(observed_sites)}; draws={args.draws}")
    print("observed_counts=",
          {w: observed["by_width"][w]["counts"] for w in WIDTHS})
    print("observed_by_width=",
          {w: {"max_abs_z": round(observed["by_width"][w]["max_abs_z"], 6),
               "dispersion": round(observed["by_width"][w]["dispersion"], 6)}
           for w in WIDTHS})
    print("global_max_abs_z=", round(observed["max_abs_z"], 6),
          "p=", round(addone(exceed_z), 6))
    print("global_max_dispersion=", round(observed["max_dispersion"], 6),
          "p=", round(addone(exceed_disp), 6))
    print("per_width_p=", {
        w: {"z": round(addone(per_width[w]["z"]), 6),
            "dispersion": round(addone(per_width[w]["disp"]), 6)}
        for w in WIDTHS})
    print("RNG=xorshift32; seeds=3301+draw_index; repair logic follows Round 44 B3.")


if __name__ == "__main__":
    main()
