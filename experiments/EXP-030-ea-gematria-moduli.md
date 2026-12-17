# EXP-030 — EA absolute positions against Gematria Primus moduli

## Question

Do the absolute concatenated rune positions of EA (rune index 28) show a concentration in any residue class modulo 29 or any of the 28 prime values assigned by Gematria Primus?

## Method

Input: Dukotah `corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`. Used unsolved rune-bearing pages 0–55, concatenated in page order without adding separators. Total: 12,956 runes and 460 EA occurrences.

Scanned 29 moduli: 29 plus all 28 Gematria Primus prime values (2 through 109). For every modulus, scanned every residue class. Statistic: maximum residue count minus its uniform expectation, maximized across all 1,480 modulus/residue features.

Null: preserve each page's exact EA count and uniformly relocate EA positions among all rune positions independently within that page. 20,000 Monte Carlo draws, deterministic Xorshift32 seed `0x29109`.

## Results

- Observed maximum: **110 / 460 EA positions** in residue 4 modulo 5.
- Excess over uniform expectation: 18.
- Mean simulated maximum across the full 1,480-feature scan: 17.1445.
- Null draws at least as large as observed: 7,299 / 20,000.
- Scan-adjusted add-one p-value: **0.3650**.

## Interpretation

No compelling modular concentration was found. The strongest raw feature was modulo 5, not a distinctive signal tied to the EA prime value 109. After accounting for the full scan, the observed maximum is ordinary under this page-stratified exchangeability null.

This does not rule out every possible Gematria-based cipher. It only weakens the simple hypothesis that absolute EA positions are organized into an obvious residue class under these moduli.

## Reproduction

```bash
node analysis/test_ea_gematria_moduli.mjs path/to/PAGES.json
```

## Status

Negative exploratory result. No prime-derived positional key or plaintext recovered.
