# EXP-013 — U86 gap-memory / lag-correlation audit

Date: 2026-12-17  
Status: completed diagnostic; no decryption or key claim.

## Question

Is the positive lag-1 autocorrelation of the 85 gaps between U86 adjacent-equal rune sites
an isolated one-step effect, or does it persist at longer lags? Does it remain unusual when
the complete lag-1..10 scan is calibrated against a histogram-preserving, exact-86-site
surrogate family?

## Input

- Corpus: `Dukotah/cicada3301/liber-primus/data/krisyotam_runes.txt`
- Selected first 55 rune-bearing segments: 12,956 runes.
- Adjacent-equal sites: 86.
- Inter-site gaps: 85.
- This reproduces the U86 object studied in upstream Round 44 B3.

## Method

For each lag 1 through 10, compute Pearson correlation between the gap sequence and itself
shifted by that lag, using the overlapping pairs and separately centered vectors.

Generate 1,000 matched surrogates. Each surrogate shuffles the complete rune stream, thereby
preserving the exact rune histogram, then applies the Round 44 B3 `site_matched_shuffle`
local-swap repair procedure until exactly 86 adjacent-equal sites remain. Extract its 85
inter-site gaps and calculate the same ten lag correlations.

To account for examining ten lags, the scan statistic is the maximum absolute correlation
across lags 1..10. Its empirical add-one p-value compares the observed maximum with the
maximum from each surrogate. RNG is deterministic xorshift32, with seeds 9001..10000;
this follows the upstream surrogate algorithm but is not a byte-for-byte replay of its
original Python RNG stream.

## Results

Observed gap autocorrelations:

| Lag | Pearson r | Per-lag empirical p |
|---:|---:|---:|
| 1 | +0.38002 | 0.00300 |
| 2 | +0.02422 | 0.80919 |
| 3 | -0.13681 | 0.20679 |
| 4 | -0.12546 | 0.26074 |
| 5 | -0.17535 | 0.11588 |
| 6 | -0.02351 | 0.83417 |
| 7 | +0.05835 | 0.58342 |
| 8 | +0.00624 | 0.96104 |
| 9 | +0.05378 | 0.63936 |
| 10 | +0.20500 | 0.06893 |

The largest absolute observed correlation across the ten lags is 0.38002 (lag 1).
The null 95th percentile of the maximum absolute lag correlation was 0.30746.
The scan-adjusted empirical add-one p-value was **0.00500** (1,000 surrogates).

## Interpretation

The lag-1 signal remains unusual after correcting for the scan across ten tested lags under
this matched surrogate family. The effect does not appear as a smooth, persistent correlation
across all subsequent lags: lags 2..9 are individually unremarkable in this run, while lag 10
is suggestive but not below 0.05.

This points to a short-memory / local-ordering anomaly in the sequence of inter-doublet
distances, rather than broad regional variation in the overall doublet rate. EXP-012 found
no excess coarse block-rate heterogeneity, which is consistent with that narrower description.

This is not evidence that the cipher has been broken, nor does it identify a plaintext,
key, or exact rejection-filter implementation. The conclusion is conditional on the
site-matched surrogate model.

## Reproduction

```bash
python3 analysis/test_u86_gap_memory.py --corpus /path/to/krisyotam_runes.txt --draws 1000
```

Standard library only. The script checks the expected 12,956-rune stream and 86 sites before
running.

## Limitations and next test

- 1,000 Monte Carlo draws give limited p-value resolution; a larger preregistered run should
  verify the result.
- xorshift32 differs from CPython's RNG. Independent implementations / seed families would
  help check RNG sensitivity.
- The surrogate's local-swap repair is not a proof of the actual cipher's generator process.
- The next useful test is a preregistered conditional model: does the next gap depend on the
  previous gap after controlling for local rune frequencies, page/segment boundaries, and
  the exact surrogate construction?

## Robustness check: second seed batch

A second batch of 1,000 surrogates was run with the same xorshift32 implementation and
same repair procedure, using seeds 500001..501000 (separate from the primary batch).
The observed lag-1 correlation remained +0.38002. In this second null batch, lag-1
correlation had mean -0.01623, median -0.02255, and central 95% interval
[-0.22139, +0.21603]. The two-sided add-one empirical p-value for |lag-1 r| was
0.00100. The max-|r| scan-adjusted add-one p-value across lags 1..10 was 0.00500.

This is a direct check of whether the exact-86-site repair routinely manufactures a
positive lag-1 correlation of the observed size: in these two batches it does not.
It is not a fully independent RNG/implementation replication; both batches use the
same xorshift32 algorithm and same repair code. A CPython random.Random reproduction
would be a useful further cross-check.
