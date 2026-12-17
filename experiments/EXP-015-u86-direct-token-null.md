# EXP-015 — direct-token null without Round 44 repair

Date: 2026-12-17  
Status: exploratory alternative-null test; not a cryptanalytic result.

## Question

Does the U86 gap-autocorrelation anomaly persist under a null construction that does not
use Round 44 B3's local-swap repair procedure?

## Construction

The source is the first 55 rune-bearing segments of
`Dukotah/cicada3301/liber-primus/data/krisyotam_runes.txt`: 12,956 runes, 29-symbol
histogram, and 86 adjacent-equal sites.

For each surrogate:

1. Select exactly 86 doublet blocks. The count assigned to rune symbol i cannot exceed
   floor(histogram[i]/2).
2. Treat each doublet as a length-two token and every remaining rune as a singleton token.
   This yields exactly 12,870 tokens.
3. Randomly arrange token labels using a weighted feasible greedy sampler. Adjacent token
   labels are forbidden from being equal, so no extra adjacent-equal sites are introduced.
4. Randomly assign the selected pair/singleton token identities within each symbol's token
   positions, preserving the exact rune histogram and exactly 86 doublets.
5. Extract the 85 gaps between doublet start positions.

This construction does not call the Round 44 local-swap repair. It uses SplitMix32 with
rejection-based bounded integers, seeds `0x5eed0000 + draw_index`.

Important limitation: the weighted greedy arrangement is not proven to sample uniformly
from all strings satisfying these constraints. Pair counts are selected by a sequential
capacity-weighted procedure. This is a distinct, explicit null model, not a universal
randomization baseline.

## Results (300 draws)

Observed gap ACF is unchanged:

| Lag | Observed r | Add-one empirical p |
|---:|---:|---:|
| 1 | +0.38002 | 0.00332 |
| 2 | +0.02422 | 0.82060 |
| 3 | -0.13681 | 0.17940 |
| 4 | -0.12546 | 0.27575 |
| 5 | -0.17535 | 0.11960 |
| 6 | -0.02351 | 0.85714 |
| 7 | +0.05835 | 0.61130 |
| 8 | +0.00624 | 0.95349 |
| 9 | +0.05378 | 0.59136 |
| 10 | +0.20500 | 0.06312 |

- Null lag-1 mean: -0.00609.
- Null lag-1 standard deviation: 0.11132.
- Median maximum absolute ACF across lags 1–10: 0.18931.
- 95th percentile of that maximum: 0.31105.
- 2 of 300 surrogates reached or exceeded the observed maximum absolute ACF of 0.38002.
- Scan-adjusted add-one empirical p = **0.00997**.

## Interpretation

The observed lag-1 correlation remains in the upper tail under this alternative construction,
which does not use Round 44's local-swap repair. This is evidence that the earlier result is
not solely a consequence of that repair routine.

However, this is an exploratory test with only 300 draws and a non-uniform greedy sampler.
It preserves the exact rune histogram and doublet count, but not page boundaries, page-specific
histograms, or a proven uniform distribution over all valid strings. The p-value is conditional
on this constructed null. It does not identify a generator, key, or plaintext.

## Reproduction

```bash
node analysis/test_u86_direct_token_null.mjs /path/to/krisyotam_runes.txt 300
```

Standard library only. The script checks corpus length and doublet count before simulation.

## Next step

Improve the alternative null's sampling properties (e.g. use sequential importance sampling
or MCMC over valid token arrangements), increase Monte Carlo draws, and test whether the
conclusion is stable across independent construction methods and page-aware constraints.
