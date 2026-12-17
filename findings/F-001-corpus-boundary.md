# F-001 — Page-boundary mismatch in the reference corpus

**Status:** Observed; interpretation unresolved.  
**Experiment:** [EXP-001](../experiments/EXP-001-corpus-boundary.md)

The reference JSON contains 56 records numbered 0–55 plus a final record numbered 56. Records 0–54 contain 12,956 symbols; including record 55 gives 13,041. The upstream statistical script uses `pages[:-2]`, which selects 55 of the 57 rune-bearing segments in the source transcription and therefore excludes the 85-symbol page record 55.

This does not reveal a plaintext or cipher key. It means the population behind the commonly repeated 12,956-symbol statistic is not transparently aligned with the upstream metadata saying pages 0–55 are unsolved.

The final record's transliteration begins `PARABLE...` while its JSON status remains `unsolved`, another metadata inconsistency. Page numbering and status must be reconciled against the original image inventory before using aggregate or boundary statistics as evidence.

**Reproduction:** See EXP-001 and `analysis/rune_stats.py`.
