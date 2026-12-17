# EXP-025 blinded EA line-start review kit

This kit is for a second reader who has not seen the EXP-022 result.

## Reader instructions

1. Give the reader only `EA-LINE-START-BLIND.csv`. Do **not** give them the answer key.
2. Each row points to a full scan image and a line number. The same scan can appear multiple times.
3. Reader records the first rune glyph in `reader_glyph`, a confidence score (e.g. 1–5), and notes.
4. Reader must not be told that half the rows are suspected EA starts. The file mixes 38 target cases and 38 same-page control line starts in randomized order.
5. After the reader returns the completed CSV, compare it with `EA-LINE-START-KEY.csv`.

The key is deliberately stored separately. Do not share it with the reader.

## Limitations

This is a full-page scan review sheet, not a crop packet. The reader must count lines from the top of the rune text area; decorative title glyphs or annotations are not text lines. A same-page control is included for each target page, but controls are not necessarily random across the whole corpus.

The target set was selected from EXP-022 and therefore is not a random sample. The purpose is to test transcription recognition at the listed sites, not estimate corpus-wide rune frequencies.
