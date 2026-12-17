# EXP-008 — Visual scan-to-cell-data spot-check (LP2 pp. 49–51)

**Status:** completed, limited validation; no cryptanalytic result.

## Question

Do the public page scans displayed by the grid inspector agree with the first-row cell sequence in its machine-readable cell dataset?

## Sources inspected

- Page 49 scan: https://cicadanotebook.com/files/66.jpg
- Page 50 scan: https://cicadanotebook.com/files/67.jpg
- Page 51 scan: https://cicadanotebook.com/files/68.jpg
- Cell dataset: https://cicadanotebook.com/files/grid_cells_254.json
- Inspector and its stated reading protocol: https://cicadanotebook.com/files/grid_inspector_254.html
- Session 245 segmentation description: https://cicadanotebook.com/sessions/245.html

The notebook says the inspector's rows/columns are 1-based, the byte offsets run continuously across the three pages, and the coordinates refer to original-image pixels. Session 245 reports 80 + 104 + 72 = 256 cells and describes its segmentation as based on three 2400 × 3600 JPEGs.

## Method

I visually inspected the three rendered page scans and compared the first printed row on each page, left-to-right, with the corresponding page/row/column records visible in the cell JSON. I did not treat the community dataset as ground truth; this is a consistency check between its displayed scans and its own transcription.

## Observations

The first rows visually read:

- Page 49: `3N 3p 2l 36 1b 3v 26 33`
- Page 50: `2M 0w 3L 3D 2r 0S 1p 15`
- Page 51: `28 2a 0J 1L 0c 3C 2o 0X`

These sequences agree with the corresponding first-row entries in `grid_cells_254.json` (including the displayed base-60 byte values for those entries).

## What this establishes

- The page images linked by the inspector are accessible and show the three expected grid pages.
- The first row on each of the three pages is consistent with the dataset's row/column ordering and preferred pair transcription.
- This is a useful sanity check against a page-order or row-order mix-up in the inspector data.

## What this does not establish

- It is not an independent transcription: the image and cell dataset are published together by the same research notebook.
- The browser-rendered scans were inspected visually; I did not download and hash the original 2400 × 3600 JPEGs, extract pixel crops, or independently segment all 512 glyphs.
- It does not independently verify all 256 pairs, the disputed cells, or the cryptographic interpretation of the resulting bytes.
- It does not reveal a key, plaintext, or solve Liber Primus.

## Next useful experiment

Obtain the original full-resolution scans as local files with verifiable hashes, then independently crop and classify all 512 glyphs using the published coordinates as a starting hypothesis—not as unquestioned truth. Prioritize cells marked as corrected/ambiguous, and keep image-only judgments separate from the archive transcription.
