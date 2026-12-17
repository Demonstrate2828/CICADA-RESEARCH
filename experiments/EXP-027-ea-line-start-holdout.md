# EXP-027 — Exploratory held-out page split for EA line-start enrichment

## Question

Does the excess of rune index 28 (ᛠ / EA) at line starts appear only in the full-corpus aggregate, or is it also present in a later-page subset?

## Method

Input: Dukotah `corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`. Used unsolved rune-bearing LP2 pages 0–55 (page 50 has no runes), with the established normalization of line offsets: unique integer offsets satisfying `0 < offset < n_runes`, plus offset 0 as the first line start.

For an exploratory split, pages 0–27 are the earlier subset and pages 28–55 the later subset. Within each page, the null preserves the exact number of EA runes and the exact line-start positions, while uniformly relocating the EA positions among that page's rune positions. This is a page-stratified fixed-histogram null.

## Results

| Subset | EA at line starts | Expected | Line starts | Runes |
|---|---:|---:|---:|---:|
| Pages 0–27 | 13 | 12.05 | 310 | 6,761 |
| Pages 28–55 | 25 | 9.09 | 284 | 6,195 |

For pages 28–55, 50,000 Monte Carlo draws produced 0 counts at least as large as 25. Add-one upper-tail estimate: **p = 1/50,001 ≈ 0.000020**. Simulated null mean: 9.09128.

The later subset's 25 observed EA line starts are therefore a strong anomaly relative to this particular within-page exchangeability null. The earlier subset is close to its expectation.

## Interpretation and limitations

This is an interesting robustness check: the aggregate EA line-start excess is not evenly distributed across the two page ranges, and the later-page subset carries most of it.

However, this split was chosen after the full-corpus anomaly was already known. It is **not preregistered**, and the later pages are not an independent external dataset. The result is exploratory and should not be advertised as an independent replication or as proof of deliberate encoding. The null also assumes EA positions are exchangeable within each page after conditioning on each page's EA count; typography, page layout, transcription conventions, or other structural features could violate that assumption.

This experiment does not decrypt any text and does not establish that EA is a key. It gives us a sharper next question: what distinguishes the later-page line starts, and does the same effect survive a genuinely pre-specified test on a separate corpus/transcription?

## Reproduction

Run:

```bash
node analysis/test_ea_line_start_holdout.mjs path/to/PAGES.json
```

The script uses a deterministic Xorshift32 generator and Floyd sampling without replacement. Monte Carlo resolution is limited to 1/50,001.

## Status

Exploratory statistical result; no plaintext or key recovered.
