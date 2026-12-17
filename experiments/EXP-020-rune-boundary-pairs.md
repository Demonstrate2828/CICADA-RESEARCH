# EXP-020 — Adjacent rune pairs at word boundaries

**Status:** completed exploratory test; no unusual boundary-specific pair signal detected.

## Question and statistic

Do particular ordered rune pairs occur disproportionately at word boundaries, rather than inside words?

For every adjacent rune pair on each of the 55 unsolved rune-bearing pages, encode the ordered pair as `29 * first_rune_index + second_rune_index` (0–840), and label the adjacency as either a word boundary or within-word. The statistic is mutual information between pair identity and this binary boundary flag.

## Input and segmentation

Input: Dukotah/cicada3301 `corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`. Per-page `segment_boundaries.word_lengths` define boundaries; each partition is validated against that page's rune count. No boundaries are inferred from punctuation in the flattened transcription.

## Null model

5,000 deterministic page-stratified permutations (seed `0x00200020`). Within each page, rune identities are shuffled across the fixed positions. This preserves each page's rune histogram, word lengths, and exact boundary slots, while destroying the observed ordering of runes. It is a conditional null, not a model of the cipher. Add-one empirical p-values are used.

## Results

- Pages: 55
- Adjacent pairs: 12,901
- Word-boundary pairs: 2,873
- Within-word pairs: 10,028
- Observed MI: **0.05036792 bits**
- Null mean: **0.05094539 bits**
- Null SD: **0.00246461 bits**
- Standardized difference: **z = -0.234**
- Upper-tail add-one p: **0.58008**
- Two-sided add-one p: **0.82224**

The observed dependence is slightly below the null mean. This test finds no evidence that specific ordered rune pairs are unusually associated with word boundaries after conditioning on page-specific rune frequencies and word lengths.

## Limitations

This tests the pair-identity/boundary association only. It does not test longer n-grams, line boundaries, semantic word structure, or any decryption. Pair categories are sparse, and the permutation assumes rune identities are exchangeable among positions within each page under the null. The curated segmentation is not independently re-transcribed here.

## Reproduction

```bash
node analysis/test_rune_boundary_pairs.mjs path/to/PAGES.json 5000
```

Source dataset: [Dukotah/cicada3301 PAGES.json](https://github.com/Dukotah/cicada3301/blob/main/corpus/B-liber-primus/PAGES.json).
