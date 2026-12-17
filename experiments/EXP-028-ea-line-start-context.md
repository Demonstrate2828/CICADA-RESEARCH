# EXP-028 — Following-rune context of line-initial EA

## Question

When rune ᛠ (EA) occurs at the beginning of a line, is the rune immediately following it unusually associated with that line-start status?

## Method

Input: Dukotah `corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`. Used unsolved rune-bearing LP2 pages 0–55. EA is rune index 28.

For each EA occurrence, recorded the following rune and whether the EA position is a line start. The statistic is mutual information between the following-rune identity (29 categories) and the binary line-start label.

The null shuffles the line-start labels among EA occurrences separately within each page, preserving the exact number of line-initial EA occurrences on every page and the following-rune values. 50,000 Monte Carlo draws; deterministic Xorshift32 seed `0x280028`.

## Results

- EA occurrences with a following rune: 460.
- EA occurrences at line starts: 38.
- Observed mutual information: **0.0452265 bits**.
- Simulated null mean: **0.0496575 bits**.
- Null draws at least as large as observed: 32,182 / 50,000.
- Add-one upper-tail estimate: **p = 0.64365**.

## Interpretation

This test found no evidence that the rune immediately after EA is specially associated with EA's line-start status under this page-stratified label-shuffle null. The observed association is below the null mean.

This does not invalidate the EA line-start enrichment. It says that a simple hypothesis — that line-initial EA is marked by a distinctive following rune — did not receive support.

Limitations: 29 possible following-rune categories are sparse for only 460 occurrences; this is exploratory; the test uses curated line boundaries and does not establish cryptographic independence.

## Reproduction

```bash
node analysis/test_ea_line_start_context.mjs path/to/PAGES.json
```

## Status

Negative contextual test. No key or plaintext recovered.
