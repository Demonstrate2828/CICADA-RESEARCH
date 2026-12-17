# F-001 — Stale page-status metadata in the reference corpus

**Status:** Observed and cross-checked against the upstream inventory.  
**Experiment:** [EXP-001](../experiments/EXP-001-corpus-boundary.md)

The reference JSON contains rune-bearing records 0–56. Its metadata and status fields are internally inconsistent: the status field marks every record as unsolved, while the metadata labels the last two records AN END and PARABLE as solved. The page labels in the metadata are one-based; the JSON record IDs are zero-based.

Cross-checking the upstream SOLVED-PAGES.json and corpus/INVENTORY.md resolves the count: pages 0–54 are the 12,956-symbol unsolved corpus; the final two records are AN END (85 symbols) and PARABLE (95 symbols). The source statistics script's pages[:-2] selection therefore matches the stated unsolved corpus.

This is a data-quality / indexing lesson, not a cryptographic discovery. Our analysis must use the explicit solved-page manifest and not trust the JSON status field by itself.

**Reproduction:** See EXP-001 and analysis/rune_stats.py.
