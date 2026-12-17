# EXP-011 — U86 single-change-point scan

Date: 2026-12-17  
Status: completed diagnostic; no key/decryption claim.

## Question

Does the elevated lag-1 autocorrelation of the 85 U86 inter-doublet gaps
(+0.380; EXP-010) arise from one abrupt transition between two constant
doublet rates along the 12,956-rune unsolved stream?

## Method

- Input: the exact 86 global site positions from upstream Round 44 B3
  `results.json` (same U86 object used in EXP-010).
- Model: one unknown cut (c), with independent constant Bernoulli rates
  on the left and right. Compare its maximized log-likelihood with one
  constant-rate Bernoulli model.
- Search all cuts from 500 through 12,456 in steps of 25 runes (479 cuts),
  imposing a 500-rune minimum segment length.
- Calibration: 20,000 fixed-seed (3301) surrogates, each selecting 86
  distinct positions uniformly from 0..12,955. Re-run the complete
  cut scan for every surrogate; use an add-one upper-tail p-value.
- Script: `analysis/scan_u86_change_point.py`, pure Python 3.

This null conditions on the total number of sites and accounts for scanning
many candidate cuts. It is intentionally a simple uniform-position null,
not the upstream `site_matched_shuffle` generator; it does not preserve the
rune histogram or the exact local constraints induced by doublet extraction.

## Results

- Best cut: 4,575.
- Sites left/right: 21 / 65.
- Estimated rates: 0.4590% / 0.7755% per rune.
- Rate ratio: 1.690.
- Twice the log-likelihood gain: 4.769.
- Null exceedances: 8,112 / 20,000.
- Add-one scan-adjusted p-value: **0.40563**.

## Interpretation

The maximum-likelihood two-rate fit prefers a higher rate in the latter
part of the stream, but a scan of this size is common under the conditional
uniform-position null. This test therefore finds **no convincing evidence
for one abrupt rate switch**.

This does not refute the EXP-010 lag-1 gap dependence, nor does it explain
it. A single step-change model is only one possible alternative. Smooth
rate drift, multiple regimes, stateful rejection behavior, page/segment
effects, and finite-sample behavior remain distinct possibilities.

The result also does not replace Round 44 B3's preregistered
`site_matched_shuffle` battery (T7 p=0.0010). Our test uses a different,
simpler null and a different statistic. The correct conclusion is narrow:
**the observed pattern is not well summarized by one obvious changepoint
under this diagnostic model.**

## Reproduction

Run:

```bash
python3 analysis/scan_u86_change_point.py
```

Expected key output: `best_cut=4575`, `left_sites=21`,
`right_sites=65`, `add_one_p=0.405629`.

## Next falsifiable step

Test smooth/local rate variation without selecting a window after seeing
the data: preregister a fixed set of block widths and a maximum-deviation
statistic, then calibrate the entire multi-width scan against the exact
upstream `site_matched_shuffle` null. If no stable effect remains, downgrade
the "regional rate heterogeneity" interpretation and investigate whether
the gap autocorrelation is a property of the rejection mechanism or of the
surrogate construction.
