# EXP-032 — adjacent Gematria-prime transformations

## Question

Do adjacent runes inside words exhibit unusual distributions after mapping them to Gematria Primus prime values and applying simple arithmetic transforms?

## Method

Source: `Dukotah/cicada3301/corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`. Used 55 rune-bearing unsolved pages, 12,956 runes, 2,928 words, and 10,028 adjacent within-word pairs.

For each adjacent pair with prime values a,b, tested four transforms modulo 29:
1. (b − a) mod 29
2. (a + b) mod 29
3. (a × b) mod 29
4. (a XOR b) mod 29

For each transform, calculated a 29-bin Pearson chi-square statistic against uniform residue counts. The scan statistic is the maximum chi-square across all four transforms.

Null: independently shuffle rune identities within each page, preserving its exact rune histogram and word-length slots. This destroys local ordering while retaining page-level composition and segmentation. 12,000 Monte Carlo draws, Xorshift32 seed `0x320032`.

## Results

| Transform | Observed chi-square |
|---|---:|
| Difference mod 29 | 173.343 |
| Sum mod 29 | 175.107 |
| Product mod 29 | 498.618 |
| XOR mod 29 | 583.345 |

- Maximum observed statistic: **583.345** (XOR mod 29).
- Mean null maximum across the four-transform scan: 643.246.
- Null draws with maximum at least as large as observed: 10,498 / 12,000.
- Scan-adjusted add-one p-value: **0.8748**.

The high raw chi-square values are not evidence by themselves: the prime mapping and arithmetic transforms create non-uniform residue distributions even under the shuffled null. The observed scan maximum is not unusual relative to that null.

## Interpretation

No evidence was found for an unusual adjacent-pair signal under these four simple transformations. This does not exclude keyed transformations, longer-range relations, or other cipher families. The corpus transcription and word segmentation are inherited from the curated dataset, not independently reconstructed here.

No key or plaintext recovered.

## Reproduction

```bash
node analysis/test_gematria_adjacent_transforms.mjs path/to/PAGES.json
```
