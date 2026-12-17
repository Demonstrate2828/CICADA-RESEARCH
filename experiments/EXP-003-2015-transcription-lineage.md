# EXP-003 — Reproduction of the 2015 transcription-lineage claim

- **Date (UTC):** 2026-12-17
- **Question:** Is the current 13,136-rune community transcription identical to the transcription committed in 2015?
- **2015 witness:** `resvolver/c1cada/translation/liber_primus.rne`
- **2015 commit:** `420a2f4d217c550eaf60dbfcab0f405fb919f02c`
- **GitHub commit timestamp:** 2015-01-23 17:56:18 UTC (unsigned commit; Git timestamps are not cryptographic proof of when the content was authored)
- **Current witness:** `krisyotam/cicada3301/liber-primus/runes-text.txt`
- **Pinned current repository commit:** `ccb069b25cce2cf1aa590ce9bdc88a51715c6a0d`
- **Method:** Retrieved both UTF-8 files independently. Extracted only the 29 Gematria Primus rune characters. Normalized the three documented codepoint aliases: ᛂ→ᛄ, ᛣ→ᛞ, ᚡ→ᚠ. Compared the resulting rune streams character-by-character.
- **Status:** exact equality reproduced after documented alias normalization.

## Result

| Measure | 2015 witness | Current witness |
|---|---:|---:|
| Raw UTF-8 text characters | 16,167 | 17,466 |
| Extracted runes | 13,136 | 13,136 |
| Normalized rune stream | — | — |
| Exact equality | `true` | `true` |

The normalized streams are identical at all 13,136 rune positions. No first differing position exists.

## Interpretation

This independently reproduces a narrow but important part of the upstream corpus-lineage report: the present community transcription is not an independent second witness if it matches the 2015 file exactly. Therefore agreement between these two files cannot be counted as independent confirmation that every rune was read correctly from the page images.

This does **not** prove the 2015 transcription itself is wrong, nor does it prove every other transcription descends from it. It also does not establish the 2015 commit timestamp cryptographically: the commit is unsigned and Git author/committer dates are editable metadata.

## Reproduction recipe

1. Fetch both exact files at the commits listed above.
2. Build the rune alphabet from the 29 entries in the Gematria Primus table.
3. Filter both texts to those runes only.
4. Normalize only the three aliases listed above.
5. Run `python analysis/compare_transcriptions.py old.rne current.txt` to reproduce the comparison. The script prints both rune counts and fails at the first differing rune.

The implementation is in `analysis/compare_transcriptions.py` and uses only the Python standard library. No third-party code from either source repository is required.

## Consequence for our research

Do not treat matching transcriptions as independent evidence. Our next validation must use primary page images, with blinded manual transcription or image-based glyph crops, and record disagreements at exact page/rune coordinates. A transcription-derived cipher result must be marked provisional until image verification.
