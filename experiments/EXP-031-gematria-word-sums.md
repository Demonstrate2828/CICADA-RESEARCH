# EXP-031 — Gematria prime sums within words modulo 29

## Question

Does converting each rune to its assigned Gematria Primus prime, reducing modulo 29, and summing within segmented words produce an unusual distribution of word residues?

## Method

Source: `Dukotah/cicada3301/corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`. Used the 55 rune-bearing unsolved pages (0–55): 12,956 runes and 2,928 words according to the supplied `word_lengths` segmentation.

For each rune, map its index to the assigned Gematria prime, take that value modulo 29, sum the values within each word, then take the word sum modulo 29. Statistic: Pearson chi-square of the 29 residue counts against a uniform distribution.

Null: independently shuffle rune identities within each page, preserving that page's exact rune histogram and the supplied word-length slots. Recompute the statistic for 10,000 draws. Xorshift32 seed `0x30030`.

## Results

- Observed chi-square: **23.8593** (28 degrees of freedom as a descriptive reference).
- Null mean: 29.7557.
- Null range in 10,000 draws: 9.1612–66.3094.
- Null draws at least as large as observed: 7,532 / 10,000.
- Add-one upper-tail Monte Carlo p-value: **0.7532**.

Observed word-sum residues are not unusually concentrated under this page-stratified shuffle. This particular prime-sum/mod-29 transform gives no evidence of a special word-level arithmetic structure.

## Interpretation and limitations

This tests one explicit transformation, not all possible uses of Gematria Primus. The prime assignments are a one-to-one relabeling of rune identities, and the result depends on the corpus's curated rune transcription and word segmentation. A negative result here does not rule out a keyed or position-dependent transformation.

No key, plaintext, or decryption was recovered.

## Reproduction

```bash
node analysis/test_gematria_word_sums.mjs path/to/PAGES.json
```
