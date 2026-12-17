# EXP-014 — independent RNG and implementation cross-check

Date: 2026-12-17  
Status: completed replication; statistical anomaly survives this implementation.

## Purpose

EXP-013 found a large lag-1 autocorrelation in the 85 gaps between 86 adjacent-equal sites
in the unsolved 12,956-rune stream. This experiment changes the random-number generator and
the implementation language to check whether the result was an artifact of the earlier
xorshift32 implementation.

## Independent implementation

- Language: JavaScript (Node.js), standard library only.
- RNG: SplitMix32, with rejection sampling for unbiased bounded integers.
- Corpus: first 55 rune-bearing segments of
  `Dukotah/cicada3301/liber-primus/data/krisyotam_runes.txt`.
- Surrogate: histogram-preserving Fisher–Yates shuffle followed by the Round 44 B3
  `site_matched_shuffle` local-swap repair, retaining exactly 86 adjacent-equal sites.
- Draws: 1,000; seeds `0x12345678` through `0x12345678 + 999`.
- Statistic: Pearson autocorrelation at lags 1–10; scan statistic is maximum absolute
  autocorrelation across those ten lags.

This is an independent RNG and language implementation, but it intentionally preserves the
same null-model design and repair logic. It is not an independent null hypothesis.

## Results

Observed correlations are unchanged because the real gap sequence is unchanged:

| Lag | Observed r | Add-one empirical p |
|---:|---:|---:|
| 1 | +0.38002 | 0.00100 |
| 2 | +0.02422 | 0.82418 |
| 3 | -0.13681 | 0.20180 |
| 4 | -0.12546 | 0.24675 |
| 5 | -0.17535 | 0.10889 |
| 6 | -0.02351 | 0.84316 |
| 7 | +0.05835 | 0.60639 |
| 8 | +0.00624 | 0.95504 |
| 9 | +0.05378 | 0.63237 |
| 10 | +0.20500 | 0.07992 |

- Observed maximum absolute ACF, lags 1–10: **0.38002**.
- Null lag-1 mean: **-0.01584**.
- Null lag-1 standard deviation: **0.10832**.
- 95th percentile of null maximum absolute ACF: **0.29173**.
- No one of the 1,000 surrogates reached the observed maximum; add-one scan-adjusted p = **0.00100**.

The p-value is at the Monte Carlo resolution floor for 1,000 draws. It should be reported as
`p <= 0.001` at this resolution, not interpreted as an exact probability.

## Interpretation

The lag-1 anomaly survives a second RNG and a separate implementation. The observed value is
larger than the 95th percentile of the maximum-across-lags null statistic, and no simulated
surrogate matched it.

This makes a simple xorshift32-specific artifact unlikely. It does **not** rule out an artifact
of the shared site-matched repair procedure, nor does it validate that this surrogate is the
true generative process for Cicada's rune stream. The experiment is evidence for an unusual
ordering pattern conditional on this null, not evidence of plaintext, a key, or a solved cipher.

## Reproduction

```bash
node analysis/verify_u86_splitmix.mjs /path/to/krisyotam_runes.txt 1000
```

The script verifies the expected rune and doublet counts before running.

## Next falsification step

Construct a materially different null that matches the exact rune histogram and 86 doublet
sites without using the Round 44 local-swap repair (for example, sample valid site positions
and doublet values directly, then fill the remaining positions subject to no unintended
doublets). Compare the gap ACF under that alternative construction. This tests the shared
repair mechanism rather than merely changing RNGs.
