# EXP-006 — Exhaustive check of I/l ambiguity under four-bin mapping

**Date:** 2026-12-17  
**Status:** Reproduced arithmetic claim; glyph identity remains unresolved.

## Question

Can the eight reported capital-I/lowercase-l ambiguities on LP2 pages 49–50 alter a classification that maps each byte to one of four fixed bins: 0–63, 64–127, 128–191, 192–255?

## Inputs and provenance

The public research notebook's session 337 (26 Nov 2026) reports eight such cells on the first two grid pages, with the ambiguous character always in the second base-60 position. It reports leading-digit counts of 3, 1, 2, and 2 for first digits 0, 1, 2, and 3 respectively, and states that all 256 assignments preserve the four-bin grid.

- Session 337: https://cicadanotebook.com/sessions/337.html
- Grid inspector: https://cicadanotebook.com/files/grid_inspector_254.html
- Cell data: https://cicadanotebook.com/files/grid_cells_254.json
- Related base-60 provenance: https://github.com/Wulfic/Cicada3301-Liber_Primus/blob/main/data/canonical/PROVENANCE.md

These are community research sources, not primary Cicada-authored explanations. We did not independently inspect all eight source-image crops in this experiment.

## Method

The base-60 alphabet is 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwx. Therefore capital I has value 18 and lowercase l has value 47.

For a pair whose first character has value a, the byte is 60*a+b. The tested category is floor(byte/64), equivalent to the four fixed ranges above.

We implemented the reported multiplicities (3, 1, 2, 2) and exhaustively enumerated all 2^8 = 256 assignments of I/l across the eight cells. The script uses only the Python standard library.

## Result

| First digit | I reading | l reading | Bin in both cases |
|---:|---:|---:|---:|
| 0 | 18 | 47 | 0 |
| 1 | 78 | 107 | 1 |
| 2 | 138 | 167 | 2 |
| 3 | 198 | 227 | 3 |

- Assignments checked: **256**
- Distinct four-bin signatures: **1**
- Each cell's bin is invariant under I/l substitution for the reported first-digit range.

The two possible byte values differ by 29, but neither endpoint crosses a 64-byte boundary for leading digits 0–3. Thus any statistic depending only on these four bin labels is unaffected by these eight I/l choices.

## Interpretation and limits

This reproduces the arithmetic invariance, not the underlying visual readings. It does **not** determine whether any printed glyph is I or l; it does not validate the eight cell coordinates; it does not test the lower six bits or any cipher hypothesis; and it says nothing about page 51 or other contested token readings.

The result is a useful control: a four-bin analysis cannot be used to resolve these glyphs, because its output is mathematically identical under every allowed assignment. Any attempt to adjudicate the glyphs must use image evidence or a method sensitive to information beyond these four bins.

## Reproduction

Run:

```bash
python3 analysis/check_grid_il_invariance.py
```

Expected final lines:

```text
assignments_checked=256
distinct_category_signatures=1
RESULT: all I/l assignments preserve the four-bin label at each cell.
```

## Follow-up after this experiment

On 2026-12-17, EXP-007 cross-checked this project's payload against the later image-adjudicated `payload_resolved.bin`. The bytes match exactly. The upstream Round 19 C1 report adjudicates the disputed cells using image-based glyph matching and measured controls. Therefore the ambiguity discussed here is not an unresolved property of the current canonical payload; EXP-006 remains only an arithmetic reproduction of why the four-bin mapping cannot distinguish I/l.