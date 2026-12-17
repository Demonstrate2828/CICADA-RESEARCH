# EXP-029 — Scan-corrected modular structure in EA line-start positions

## Question

Among the 38 observed line-initial EA occurrences, do page numbers, line numbers, or within-page rune offsets show a modular concentration that could motivate a numeric-key hypothesis?

## Search family

For each of three coordinates — LP2 page index, 1-based line number, and within-page rune offset — scanned every modulus m=2 through 29 (84 features total). For each feature, statistic = largest residue-bin count minus the uniform expectation 38/m. The reported statistic is the maximum over the entire 84-feature family.

## Null and simulation

Input: Dukotah `corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`. Used unsolved rune-bearing pages 0–55, with normalized line starts.

For each page, preserve its exact total number of EA runes and its fixed line-start positions, then uniformly relocate EA positions among all rune positions on that page. Recompute the maximum modular statistic over all 84 features for each draw. 50,000 Monte Carlo draws, deterministic Xorshift32 seed `0x290029`.

## Results

- Observed line-initial EA count: 38.
- Largest raw modular concentration: line number modulo 10; counts by residue `[2,11,5,3,4,2,3,2,4,2]`; max excess over 38/10 = 7.2.
- Another raw concentration: offset modulo 16; max excess = 6.625.
- Mean simulated maximum statistic: 5.5193.
- Null draws with maximum statistic at least observed: 4,718 / 50,000.
- Scan-adjusted add-one p-value: **0.09438**.

## Interpretation

The most striking raw pattern is 11 of 38 line-initial EA occurrences falling on line numbers congruent to 1 modulo 10. However, after accounting for the search across 84 modular features, this is **not statistically compelling** under the specified null (p≈0.094). It is not a robust basis for inferring a prime, modular, or Gematria-derived key.

This is a useful negative result: the EA line-start anomaly does not currently reveal a convincing simple modular code in page, line, or offset coordinates.

Limitations: the test family is a deliberately bounded exploratory search; it does not cover every possible coordinate transform or key family. The corpus segmentation is curated. A non-significant result does not establish absence of structure.

## Reproduction

```bash
node analysis/test_ea_modular_positions.mjs path/to/PAGES.json
```

## Status

No modular key pattern identified; no plaintext or decryption recovered.
