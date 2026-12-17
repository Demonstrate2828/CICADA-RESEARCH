# EXP-033 — repeated rune sequences inside words (length 3–10)

## Question

Do exact rune sequences of length 3 through 10 repeat unusually often inside segmented words?

## Method

Source: `Dukotah/cicada3301/corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`. Used 55 rune-bearing unsolved pages: 12,956 runes and 2,928 words.

For each length k=3…10, count collision pairs: every occurrence of an n-gram contributes the number of earlier occurrences of the same n-gram within that same word. No sequence crossing a word boundary is counted.

Null: independently shuffle rune identities within each page, preserving each page's exact rune histogram and the supplied word-length slots. 5,000 draws, Xorshift32 seed `0x330033`. For the scan correction, standardize each length with nonzero null variance and use the maximum z-score across those lengths.

## Results

| n-gram length | Observed repeated collision pairs | Null mean | Null SD |
|---:|---:|---:|---:|
| 3 | 1 | 0.5142 | 0.7472 |
| 4 | 0 | 0.0106 | 0.1044 |
| 5–10 | 0 each | 0 each | 0 each |

Only lengths 3 and 4 had nonzero null variance. Their observed z-scores were +0.650 and −0.102. The scan maximum was +0.650; 1,964 of 5,000 null scans reached or exceeded it. Scan-adjusted add-one p-value: **0.3929**.

## Interpretation

No unusual within-word repetition was detected. In particular, there are no repeated within-word sequences of length 5–10 in this corpus under the supplied segmentation. For those lengths the null also produced zero collisions in all 5,000 draws, so there is no variance-based test statistic to interpret.

This is a narrow negative result. It does not test sequences crossing word boundaries, cross-page alignments, keyed substitutions, or other encodings. The transcription and segmentation are curated source data, not independently reconstructed in this experiment.

No plaintext or key recovered.

## Reproduction

```bash
node analysis/test_repeated_word_ngrams.mjs path/to/PAGES.json
```
