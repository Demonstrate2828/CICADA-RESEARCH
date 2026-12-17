# EXP-010 — Independent reproduction of the U86 gap autocorrelation

**Date:** 2026-12-17  
**Status:** descriptive reproduction + alternative null sensitivity check; not a decryption.

## Question

Can the Round 44 T7 lag-1 correlation be reproduced directly from its published 85-gap sequence, and does it depend on a single adjacent pair?

## Input and provenance

The 85 integer gaps are copied exactly from `real_sites_U86.gaps` in the upstream Round 44 B3 `results.json` (Dukotah/cicada3301). Upstream file URL:

https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/round44/W2-B3-doublet-sites/results.json

Upstream blob SHA: `e928e51f5bc4069502e1f17210f31dbbcd792037`.

## Independent results

Using only the published gap vector:

- Number of gaps: 85.
- Pearson lag-1 autocorrelation: **+0.380019689241**.
- Spearman lag-1 correlation: **+0.268050998502**.
- Leave-one-adjacent-pair-out Pearson range: **+0.293268464881 to +0.423277309672**. No single adjacent pair is necessary for the positive sign.
- A separate 200,000-draw permutation test that randomly reorders the same 85 gap values gives two-sided empirical **p = 0.000440** (88 extreme draws).

The permutation test preserves the exact marginal multiset of gap lengths but destroys their order. It is an alternative sensitivity check, **not** the upstream `site_matched_shuffle` null. Its p-value must not be substituted for the upstream registered p-value (reported as 0.0010 after the D=10,000 extension).

## Interpretation

The correlation is reproducible and is not explained by one isolated adjacent pair. This supports the descriptive statement that large and small gaps tend to occur near gaps of similar size.

It does **not** establish why this happens. Plausible mechanisms include a changing rejection/slip rate, session boundaries, or another stateful process. The correlation alone cannot distinguish these, and it does not reveal a plaintext or key.

## Reproduction

Run:

```bash
python3 analysis/gap_autocorrelation_audit.py
```

The script uses Python's standard library only. The permutation seed is fixed at 3301.

## Limitations / next test

A stronger mechanism test needs the full rune stream with exact page/line boundaries and a pre-registered comparison among:
1. constant-rate Bernoulli rejection;
2. piecewise-constant rate with one or more change points;
3. page/session-reset rate;
4. smooth rate drift.

Each model must be fitted and scored against held-out positions, with matched null simulations and correction for searching change points. The current experiment does not run that model comparison.
