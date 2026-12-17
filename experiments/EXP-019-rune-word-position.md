# EXP-019 — Rune identity versus within-word position

**Status:** completed exploratory test; no positive positional signal detected.

## Question

Does rune identity depend on position inside a word (initial, interior, final, or a one-rune word), beyond what is explained by each page's rune frequencies and word-length pattern?

## Canonical input and segmentation

Input: Dukotah/cicada3301 `corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`.

The dataset identifies the 55 rune-bearing unsolved LP2 pages, their 12,956 rune indices, and per-page `segment_boundaries.word_lengths`. Each page's word lengths sum exactly to its rune count. This avoids inferring word boundaries from hyphens, slashes, periods, or flattened text. The 55 segments correspond to book pages 0–49 and 51–55; book page 50 is the runeless base-60 table.

## Predefined statistic

For every rune, assign one of four within-word position classes:

- 0: first rune of a multi-rune word
- 1: interior rune
- 2: last rune of a multi-rune word
- 3: singleton word

The primary statistic is empirical mutual information, in bits, between rune identity (29 possible values) and this four-class position label, pooled across all unsolved pages.

## Null model

5,000 deterministic page-stratified permutations (SplitMix32-style 32-bit generator; seed `0x00190019`). Within each page, shuffle rune identities uniformly across that page's fixed word-position slots. This preserves exactly:

- each page's rune histogram;
- each page's rune count;
- every word length and every within-word position slot;
- the number of pages and total corpus size.

It destroys the association between rune identity and within-word position. Add-one empirical p-values are reported. This is a conditional permutation test, not a model of the encryption process.

## Results

- Pages: 55
- Runes: 12,956
- Words: 2,829
- Position slots: initial 2,829; interior 7,199; final 2,829; singleton 99
- Observed mutual information: **0.00420223 bits**
- Null mean: **0.00480311 bits**
- Null SD: **0.00074310 bits**
- Standardized difference: **z = -0.809**
- Upper-tail add-one p: **0.78924**
- Two-sided add-one p (distance from null mean): **0.40952**
- Null 95th percentile: **0.00609339 bits**

The observed association is slightly below the permutation mean, not above it. There is no evidence in this test that rune identity carries an unusual initial/interior/final/singleton preference once page-specific rune frequencies and word lengths are held fixed.

## Interpretation and limitations

This is a negative result for one specific structural hypothesis. It does **not** show that the text lacks word-level structure, does not test rune bigrams or line positions, and does not decrypt any page. The permutation assumes exchangeability of rune identities among slots within each page under the null. The PAGES segmentation is a curated research dataset, not an independently re-transcribed source in this experiment.

Next useful direction: test rune transitions at word boundaries separately from transitions inside words, with page boundaries retained and a null that preserves per-page rune counts and word lengths.

## Reproduction

Run from the repository root with Node.js:

```bash
node analysis/test_rune_word_position.mjs path/to/PAGES.json 5000
```

Source dataset: [Dukotah/cicada3301 PAGES.json](https://github.com/Dukotah/cicada3301/blob/main/corpus/B-liber-primus/PAGES.json).
