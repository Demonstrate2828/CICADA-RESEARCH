# EXP-021 — Rune identity versus line position

**Status:** exploratory positive structural signal; requires independent replication.

## Question

Is rune identity associated with its position within a line (first, interior, or last), after conditioning on page-specific rune frequencies and the exact line layout?

## Input and boundary handling

Input: Dukotah/cicada3301 `corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`.

Used the 55 unsolved rune-bearing pages (12,956 runes). Each page's `segment_boundaries.line_break_offsets` supplies cumulative line endpoints. Some records repeat the terminal endpoint (and page 49 contains many repeated terminal offsets); the script deduplicates offsets, retains only unique interior endpoints, and appends the page length once. This creates a complete, non-overlapping partition of each page. A line's first and last rune are labelled separately; all other runes are interior.

The resulting dataset contains 594 lines: 594 first-position slots, 594 last-position slots, and 11,768 interior slots. No singleton lines occur under this normalized layout.

## Statistic and null

Primary statistic: mutual information (bits) between the 29-way rune identity and the three-way line-position class.

5,000 deterministic page-stratified permutations (seed `0x00210021`). Within each page, rune identities are shuffled across that page's fixed line-position slots. This preserves every page's rune histogram, line lengths, page length, and position-slot counts while destroying the observed rune-to-line-position association.

## Results

- Observed MI: **0.00614144 bits**
- Null mean: **0.00314595 bits**
- Null SD: **0.00059100 bits**
- Standardized difference: **z = +5.069**
- Permutations at least as large as observed: **0 / 5,000**
- Upper-tail add-one empirical p: **0.000200**
- Two-sided distance-from-null-mean add-one p: **0.000200**

This is a clear deviation from this particular page-stratified exchangeability null: rune identity is not distributed independently of line-initial/interior/final position in the observed transcription.

## What this does—and does not—mean

This is the first positive structural signal in the recent word/line-boundary tests. It is **not a decryption**, does not identify a key, and does not establish that the line-position pattern was intentionally encoded. It could reflect linguistic-like formatting, transcription conventions, image layout, or another structural mechanism.

The p-value is a Monte-Carlo resolution bound under this specific null, not a universal probability that the result is random. The permutation assumes rune identities are exchangeable among positions within each page under the null. The PAGES.json transcription and its line segmentation are curated research data; this experiment did not independently re-read all source images. The analysis is exploratory and should be replicated against an independent transcription or image-derived line segmentation before stronger claims.

## Descriptive follow-up

Several rune indices show relatively high raw boundary-position rates, but these are descriptive only and have not been tested with a multiple-comparison correction. Do not treat the top-ranked runes as confirmed markers.

## Reproduction

```bash
node analysis/test_rune_line_position.mjs path/to/PAGES.json 5000
```

Source dataset: [Dukotah/cicada3301 PAGES.json](https://github.com/Dukotah/cicada3301/blob/main/corpus/B-liber-primus/PAGES.json).
