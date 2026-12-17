# EXP-026 — blinded review kit integrity check

**Status:** passed structural validation.

Revalidated the committed EXP-025 blind sheet and answer key against the pinned source structure in `Dukotah/cicada3301/corpus/B-liber-primus/PAGES.json` (blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`).

Checks:
- 76 blind rows and 76 answer-key rows.
- 38 target rows and 38 controls.
- All blind IDs unique; every blind row maps to the same scan/page/line in the key.
- All scan URLs follow the documented page-to-scan mapping (scan = LP2 page + 17).
- All 38 target rows resolve to rune index 28 at the specified line start.
- All 38 controls resolve to a rune other than index 28.
- Every line number and rune offset in the answer key matches the normalized line-start offsets (unique interior offsets, terminal endpoint excluded, start offset 0 included).

No structural mismatches were found. This validates the review instrument's mapping and answer key, **not** the visual glyph readings. EXP-025 remains uncompleted until a second reader fills the blind sheet without seeing the key.
