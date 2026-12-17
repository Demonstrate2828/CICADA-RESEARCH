# EXP-034 — within-page periodicity and page joins

## Question

Do rune identities recur at unusual fixed distances within pages, and do adjacent pages show a special matching symbol at their join?

## Method

Source: `Dukotah/cicada3301/corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`. Used 55 rune-bearing unsolved pages, 12,956 runes.

### Within-page lag scan

For each lag 2–32, count pairs of equal rune identities separated by that distance, considering only pairs fully inside a page. Lag 1 was excluded because adjacent-repeat suppression was already examined in EXP-001 and EXP-010–018.

Null: independently shuffle rune identities within each page, preserving each page's exact rune histogram. 5,000 draws; calculate standardized deviations at each lag and the maximum absolute z across all 31 lags.

### Page joins

There are 54 joins between consecutive rune-bearing pages. Count joins where the last rune of one page equals the first rune of the next. Null: same independent within-page shuffle; 20,000 draws.

## Results

### Within-page lags 2–32

- Largest absolute z: **2.886**, at lag 11 (363 matches vs null mean 421.14).
- Second-largest: lag 24, z=+1.999.
- Scan-adjusted add-one p-value: **0.1196** (597 / 5,000 null scans at least as extreme).

No compelling periodicity was detected across the tested lags.

### Page joins

- Observed equal-symbol joins: **0 of 54**.
- Null mean: 1.859.
- Probability of 0 or fewer joins under the shuffle null: **0.1511** (Monte Carlo add-one estimate).

Zero matching page joins is not unusual in this small sample.

## Interpretation

This experiment finds no convincing short-period signal at lags 2–32 and no special same-rune continuity at page boundaries. It does not test all possible periods, cross-page cipher state, or transformations that map one page's ending to the next page's beginning.

The strong lag-1 deficit is intentionally not presented as a new finding; it is the already-known adjacent-doublet suppression studied in earlier experiments.

No plaintext or key recovered. The source transcription and page segmentation remain curated inputs.

## Reproduction

```bash
node analysis/test_cross_page_periodicity.mjs path/to/PAGES.json
```
