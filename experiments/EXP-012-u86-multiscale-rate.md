# EXP-012 — U86 multiscale block-rate test

Date: 2026-12-17  
Status: completed diagnostic; no key/decryption claim.

## Question

Does the U86 doublet-site sequence show unusually strong local rate variation at fixed
rune-block widths 250, 500, 1,000 and 2,000, when compared with the same histogram-preserving,
exact-site-count surrogate family used by upstream Round 44 B3?

This is a follow-up to EXP-010 (gap lag-1 autocorrelation) and EXP-011 (single changepoint).

## Input and provenance

- Upstream corpus: `Dukotah/cicada3301/liber-primus/data/krisyotam_runes.txt`
- Upstream Git blob SHA: `f7b534a33edeb212d427329798438325307463d7`
- Selected stream: first 55 rune-bearing segments, 12,956 runes.
- Extracted adjacent-equal sites: 86, matching Round 44 B3 U86.
- Upstream surrogate implementation: `analysis/round44/W2-B3-doublet-sites/b3lib.py::site_matched_shuffle`.

## Method

For each fixed width, divide the 12,956-rune stream into contiguous blocks from offset zero.
Calculate (1) the maximum absolute binomial-standardized deviation of any block count from
its expected count and (2) the Pearson chi-square dispersion statistic divided by degrees of
freedom. Then take the maximum of each statistic across all four widths. The global maximum
is calibrated against surrogates, so the four-width scan is included in the null calibration.

Each surrogate:
1. shuffles the full 12,956-rune stream, preserving the exact 29-symbol histogram;
2. repeatedly chooses a current adjacent-equal site uniformly at random;
3. applies the upstream B3 local swap repair until exactly 86 sites remain;
4. extracts the site positions and computes the same four-width statistics.

We ran 1,000 surrogates with seeds 3301 through 4300. The structural algorithm follows
upstream B3; deterministic xorshift32 replaces CPython's Mersenne Twister, so this is an
independent implementation of the same surrogate procedure, not a byte-for-byte replay of
the upstream random stream.

## Results

Observed block counts:

| Width | Counts by consecutive block |
|---:|---|
| 250 | 2,1,1,4,1,0,1,1,4,1,2,0,1,0,0,1,0,1,4,1,1,2,1,5,3,2,4,1,4,1,1,2,3,2,4,2,0,0,1,1,2,0,4,3,2,1,2,1,1,1,1,2 |
| 500 | 3,5,1,2,5,2,1,1,1,5,3,6,5,5,5,3,5,6,0,2,2,7,3,3,2,3 |
| 1,000 | 8,3,7,2,6,9,10,8,11,2,9,6,5 |
| 2,000 | 11,9,15,18,13,15,5 |

| Width | Max absolute z | Dispersion |
|---:|---:|---:|
| 250 | 2.60183 | 1.04145 |
| 500 | 2.02732 | 1.07795 |
| 1,000 | 1.80613 | 1.30935 |
| 2,000 | 1.30093 | 0.69790 |

Global scan-adjusted empirical add-one results:

- Maximum absolute z across widths: **p = 0.79021** (789? exceedances; see script output for exact count).
- Maximum dispersion across widths: **p = 0.36464**.
- Per-width maximum-z p-values: 250: 0.78322; 500: 0.79121; 1,000: 0.60140; 2,000: 0.72727.
- Per-width dispersion p-values: 250: 0.37163; 500: 0.33267; 1,000: 0.20679; 2,000: 0.64336.

## Interpretation

**No excess multiscale block-rate heterogeneity was detected** at these four fixed scales
under the Round 44 B3 site-matched surrogate family. The 1,000-rune block counts may look
uneven by eye, but their maximum deviations and dispersion are ordinary in the matched
surrogates.

This is important because EXP-010's T7 gap lag-1 autocorrelation was significant under the
upstream battery (p=0.0010), while EXP-012 does not find corresponding block-count
overdispersion. Thus the safe interpretation is narrower than "the local repeat rate changes
smoothly": **the ordering of consecutive gaps is unusual, but coarse fixed-width block counts
do not show a matching excess-rate signal**.

Possible explanations still include short-range dependence in the rejection process, subtle
within-block structure below these widths, interactions between adjacent candidate pairs, or
features of the surrogate construction. This test does not identify which explanation is true.

## Reproduction

The script uses only the Python standard library:

```bash
python3 analysis/test_u86_multiscale_rate.py --corpus /path/to/krisyotam_runes.txt --draws 1000
```

The corpus must be the upstream file identified above. The script checks the expected 12,956
runes and 86 sites before running. The fixed-width family, statistic, and RNG are fully
specified in the script.

## Limitations

- This tests four predeclared widths and two block statistics, not every possible spatial
  scale or every possible stateful filter.
- The xorshift32 stream differs from CPython's RNG, although the shuffle/repair procedure is
  structurally matched. Independent seeds are used per draw.
- A non-significant result is not proof of stationarity.
- This is not a decryption, key, or plaintext result.
