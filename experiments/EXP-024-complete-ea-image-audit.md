# EXP-024 — complete image audit of EA line starts

**Status:** all 38 predicted EA line-initial sites visually checked against page scans; no mismatches recorded.

## Scope

EXP-022 identified 38 occurrences of rune index 28 (ᛠ / EA) at line starts across 55 unsolved LP2 pages. EXP-023 checked 14 occurrences on six selected scans. This follow-up inspected the remaining 24 occurrences on the corresponding page images.

The page-to-scan mapping follows the image repository's documented convention: LP2 page (p) corresponds to scan (p+17). The image files are from `Wulfic/Cicada3301-Liber_Primus`; the curated rune/line offsets are from `Dukotah/cicada3301/corpus/B-liber-primus/PAGES.json`.

## Audit result

- Predicted sites: **38**
- Sites visually inspected: **38**
- EA glyph visually consistent with the first glyph of the indicated line: **38**
- Visible mismatches recorded: **0**
- Uncertain readings recorded: **0**

The audit manifest records LP2 page, scan, line number and rune offset for every occurrence.

## Important limitations

This was a visual check by the same analyst who knew the predicted locations and rune identity. It is **not blinded** and not an independent second-reader adjudication. Some scans contain decorated or red-highlighted text, and the canonical transcription has a known community lineage. Therefore the result should be described as a complete first-pass visual spot-check, not an independent validation.

No line boundary or rune reading was changed, so EXP-022's statistical result is unchanged. The finding remains an anomaly under its page-stratified exchangeability null:
- EA at line starts: 38 observed vs approximately 21.19 expected.
- Max-|Z| family-wise adjusted Monte Carlo p approximately 0.01483 across 58 rune/edge comparisons.

This still does not establish an intentional code, plaintext, key, or decryption.

## Next rigorous step

Ask a second reader to inspect the 38 listed line starts without revealing which rune is expected or why those positions were selected. Better still, create cropped images with randomized IDs and mix in control positions where other runes begin lines. Record their readings before unblinding. Only then should we call the image verification independent.

## Artifacts

- [EXP-022 statistical report](EXP-022-rune-line-edge-enrichment.md)
- [Complete 38-site audit manifest](../data/EA-LINE-START-AUDIT.csv)
- [Audit manifest builder](../analysis/build_ea_line_start_audit.mjs)
- [Image source and provenance](https://github.com/Wulfic/Cicada3301-Liber_Primus/blob/main/data/canonical/PROVENANCE.md)
