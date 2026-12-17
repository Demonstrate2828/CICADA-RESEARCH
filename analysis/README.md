# Analysis

Place scripts and notebooks here.

Requirements:
- Prefer deterministic scripts with pinned dependencies.
- Keep source artifacts read-only.
- Record input hashes and parameters in output.
- Include small tests for rune mappings, page indexing, and transformations.
- Avoid relying on an opaque solver without documenting its algorithm.

## First reproducible audit

- `rune_stats.py` computes symbol counts, normalized IoC, adjacent repeats, and Shannon entropy from the pinned JSON schema.
- `python analysis/rune_stats.py --self-test` runs a deterministic formula check.
- `EXP-001-results.json` stores the measured output for page ranges 0–54 and 0–55.
- Use the explicit solved-page manifest when selecting unsolved records; the reference JSON's per-page `status` fields are stale.
