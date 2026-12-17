# EXP-001 — Audit of the published LP2 corpus boundary

- **Date (UTC):** 2026-12-17
- **Question:** Does the published 12,956-symbol statistical sample match the actual unsolved page range?
- **Source corpus:** `Dukotah/cicada3301/liber-primus/dataset/liber_primus.json`
- **Pinned source commit:** `055e8d0ffcdfd777a3c65fbe62699649ed065447` (2026-12-15)
- **Corpus blob SHA:** `546568eb018d8cbf511376f920ef43dd50f3a20f`
- **Retrieval:** GitHub raw/API content, 2026-12-17 UTC.
- **Method:** Parse JSON `pages[].indices`; concatenate page records by their numeric `page`; calculate symbol count, normalized index of coincidence, adjacent equal-symbol rate, and Shannon entropy. Independent implementation is in `analysis/rune_stats.py`.
- **Status:** reproduced arithmetic; page mapping reconciled against the upstream solved-page manifest and inventory.

## Observations

The JSON has records numbered 0–56. Its metadata says pages 0–55 are unsolved and labels AN END as page 56 and PARABLE as page 57, but those labels are one-based while the JSON page field is zero-based. The current upstream SOLVED-PAGES.json and corpus/INVENTORY.md clarify that pages 0–54 are the 12,956-symbol unsolved corpus; the final two rune-bearing records are AN END (85 symbols) and PARABLE (95 symbols). The JSON status fields are stale: they label those final two solved records as unsolved.

Independent aggregation gives:

| Selection | Pages | Symbols | IoC × 29 | Adjacent repeats | Repeat rate | Entropy |
|---|---:|---:|---:|---:|---:|---:|
| 0–54 inclusive | 55 | 12,956 | 0.999874 | 86 | 0.6638% | 4.856504 |
| 0–55 inclusive | 56 | 13,041 | 0.999819 | 88 | 0.6748% | 4.856551 |

The source's `analysis/run_stats.py` constructs `unsolved = [i for p in pages[:-2] for i in p]`. The source transcription currently parses into 57 non-empty rune-bearing segments. Therefore `pages[:-2]` selects 55 segments, not 56. This exactly explains why that script's stated sample has 12,956 symbols: it excludes the 85-symbol record corresponding to page 55 in the JSON dataset.

## Interpretation

The 12,956-symbol sample is **consistent** with the clarified upstream inventory: pages 0–54 are unsolved, and the final two records are solved pages. The problem is stale metadata in the JSON (status and ambiguous zero-/one-based page labels), not a demonstrated error in the statistical sample. This is a data-quality finding, not a cipher breakthrough.

The upstream repository itself contains important corrections: its current elimination ledger explicitly retracts the earlier claim that the cipher is proven information-theoretically unsolvable. It narrows the claim to “OTP-class”: a true external pad and some finite, short-seed-derived keystreams are not distinguished by the cited ciphertext statistics. We must not repeat the older stronger claim as established fact.

## Reproduction

1. Download the source JSON from the URL in `data/SOURCES.md`.
2. Run:
   ```bash
   python analysis/rune_stats.py --self-test
   python analysis/rune_stats.py --input liber_primus.json --through-page 54
   python analysis/rune_stats.py --input liber_primus.json --through-page 55
   ```
3. Compare output symbol counts with this report.

## Limitations / next test

- This audits the transcription dataset's own indices; it does not independently verify every rune against the original page images.
- It does not settle whether page 55 should be classified as unsolved, solved, or a numbering variant.
- Next: reconcile the zero-based file numbers with the one-based page labels in all future analysis, and use the explicit solved-page manifest rather than the stale per-record status fields.
