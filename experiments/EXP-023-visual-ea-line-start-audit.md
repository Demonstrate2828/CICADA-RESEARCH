# EXP-023 — visual spot-check of EA line-initial enrichment

**Status:** partial image-level confirmation; the full 38-occurrence set is not yet adjudicated.

## Question

EXP-022 found 38 line-initial occurrences of rune index 28 (ᛠ / EA), against a page-stratified null expectation of about 21.19. Are the line boundaries and EA readings real features of the page scans, or artifacts of the curated line-offset data?

## Sources

1. Statistical corpus: `Dukotah/cicada3301/corpus/B-liber-primus/PAGES.json`, blob SHA `259c47ce1c66f58a0968258f7912b49e8edc0d0e`.
2. Image scans and page mapping: `Wulfic/Cicada3301-Liber_Primus`, whose `data/canonical/PROVENANCE.md` documents the scan mapping as LP2 page 0–57 = scan 17–74 (scan = 17 + LP2 page).
3. The Wulfic canonical rune transcription is documented as derived from the rtkd/iddqd community transcription with five numeric-grid corrections. Therefore, its rune text is **not an independent transcription witness**. The scan images, however, can be inspected directly.

## Procedure

Selected six pages among the stronger page-level contributors to EA-at-line-start counts. For each page:
- read the image itself, not just its text file;
- checked the visible number and ordering of horizontal rune lines;
- compared the first glyph of each line against the EA rune in the supplied transcription;
- recorded the number of EA line starts.

This is a purposive spot-check of high-contribution pages, not a random sample and not a complete audit of all 38 observations.

## Results

| LP2 page | Scan | Visible text lines | EA at line starts | Image Git blob |
|---:|---:|---:|---:|---|
| 17 | 34 | 12 | 3 | `4d63ba27eb7f91594a665bfd8055d38707df644e` |
| 34 | 51 | 12 | 2 | `e6249fa4cf3a1163d2ef3b38dbed59a886a4d94c` |
| 37 | 54 | 11 | 2 | `ff7e60c2a574512200bea0f49d76808ecfb3e21f` |
| 41 | 58 | 12 | 3 | `cef4a7baf17e31676ec219db99808287a63b6f33` |
| 43 | 60 | 12 | 2 | `165003151e37729d2b4fde70c92a432ad9c70d00` |
| 44 | 61 | 12 | 2 | `6aaa4e0d3b89d652ef4eec43af4382d871e9e087` |
| **Total** | | **71** | **14** | |

In all six inspected images, the observed line starts are visually consistent with the EA glyph readings in the transcription. The line counts also agree with the corresponding line segmentation in the PAGES corpus. No mismatch was noticed in this selected set.

## Interpretation

This is meaningful partial corroboration: **14 of the 38 EA-at-line-start observations (in six selected pages) have a visible image-level match**. It reduces the likelihood that the effect is solely a malformed line-offset array or a simple transcription parsing bug.

It does not establish that all 38 occurrences are correct. It also does not establish that the enrichment is intentional or cryptographic. Page selection was outcome-informed, the image set and text corpus are both community-preserved materials, and the transcription's rune text has a known community lineage. A blinded or independently prepared audit of all 38 occurrences is still required.

## Next step

Create a complete audit sheet for all 38 EA line starts, with page/scan number, line number, image crop, transcription glyph, and adjudication (confirmed / uncertain / mismatch). Have a second reader adjudicate without seeing the statistical expectation. Then rerun EXP-022 using only visually confirmed cases and corrected line offsets if needed.

## References

- [Wulfic scan 58 / LP2 page 41](https://github.com/Wulfic/Cicada3301-Liber_Primus/blob/main/pages/page_58/images/58.jpg)
- [Wulfic image provenance and page-to-scan mapping](https://github.com/Wulfic/Cicada3301-Liber_Primus/blob/main/data/canonical/PROVENANCE.md)
- [EXP-022 report](EXP-022-rune-line-edge-enrichment.md)
