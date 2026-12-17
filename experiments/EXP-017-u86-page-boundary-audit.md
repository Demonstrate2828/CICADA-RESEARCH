# EXP-017 — page-boundary audit of U86 gap autocorrelation

Date: 2026-12-17  
Status: important diagnostic; changes interpretation of EXP-010 through EXP-016.

## Question

Does the reported lag-1 autocorrelation of the 85 gaps between 86 adjacent-equal rune sites remain when gaps and consecutive-gap pairs are restricted to the same page?

The prior U86 analyses concatenate the first 55 rune-bearing segments (pages) into one 12,956-rune stream. A gap between doublets on different pages therefore includes the tail of one page and the beginning of another. Consecutive global gaps can also straddle page boundaries. This may create or distort apparent dependence.

## Input and reproduction

Input: `Dukotah/cicada3301/liber-primus/data/krisyotam_runes.txt`, first 55 rune-bearing segments, 12,956 runes. The corpus was fetched from the pinned upstream repository during this audit; blob SHA: `f7b534a33edeb212d427329798438325307463d7`.

Run:

```bash
node analysis/audit_u86_page_boundaries.mjs /path/to/krisyotam_runes.txt
```

The script uses only Node.js standard-library functionality.

## Results

- Pages/segments: 55
- Runes: 12,956
- Adjacent-equal sites: 86
- Global gaps: 85
- Of the 85 gaps, 44 are between doublets on the same page and 41 cross a page boundary.
- The original concatenated lag-1 statistic uses 84 consecutive-gap pairs and gives Pearson r = +0.3800196892.
- Restricting to consecutive gap pairs where both gaps are entirely within the same page leaves only 21 pairs; pooled Pearson r = -0.0493717771.

Page-restricted pooled correlations by gap lag:

| Lag | Pair count | Pearson r |
|---:|---:|---:|
| 1 | 21 | -0.04937 |
| 2 | 8 | -0.11213 |
| 3 | 3 | -0.18678 |
| 4–10 | 0 | not estimable |

Only 13 pages contain at least two within-page gaps, so page-restricted estimates have very low sample size.

## Interpretation

This is a material qualification of the earlier U86 claim. The +0.38002 correlation is a property of the globally concatenated gap sequence. It is not reproduced by the small set of consecutive-gap pairs wholly contained within individual pages.

The result does **not** prove the original signal is an artifact: only 21 within-page lag-1 pairs remain, which is far too little for a meaningful significance test. But it does mean EXP-010 through EXP-016 cannot be treated as evidence of a page-local short-memory feature without a page-aware null model.

The next valid test must preserve page boundaries and, ideally, each page's rune histogram and doublet count. Any global null that shuffles across page boundaries is insufficient for this question.

No key, plaintext, or decryption has been found. EXP-015/016 results remain valid only for their stated globally concatenated null constructions; their interpretation must be qualified by this page-boundary audit.
