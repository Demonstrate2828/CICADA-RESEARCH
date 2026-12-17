# Source register

## S-001 — Liber Primus machine-readable transcription
- **URL:** https://github.com/Dukotah/cicada3301/blob/055e8d0ffcdfd777a3c65fbe62699649ed065447/liber-primus/dataset/liber_primus.json
- **Raw URL:** https://raw.githubusercontent.com/Dukotah/cicada3301/055e8d0ffcdfd777a3c65fbe62699649ed065447/liber-primus/dataset/liber_primus.json
- **Repository:** Dukotah/cicada3301
- **Pinned commit:** 055e8d0ffcdfd777a3c65fbe62699649ed065447 (2026-12-15)
- **Git blob SHA:** 546568eb018d8cbf511376f920ef43dd50f3a20f
- **Type:** Community transcription / secondary research corpus; not an original Cicada artifact.
- **Use:** Input to EXP-001. The dataset records rune indices, transliteration, page numbering, and claimed image hashes.
- **License caution:** The upstream repository's MIT license explicitly excludes underlying Cicada puzzle artifacts and third-party transcriptions from its license grant. This project links to the transcription rather than redistributing it.
- **Caveat:** Upstream metadata, page records, and statistical scripts show a page-boundary inconsistency documented in `experiments/EXP-001-corpus-boundary.md`.

## S-002 — Upstream current research ledger
- **URL:** https://github.com/Dukotah/cicada3301/blob/055e8d0ffcdfd777a3c65fbe62699649ed065447/liber-primus/ELIMINATION-LEDGER.md
- **Type:** Secondary cryptanalysis / research claims.
- **Use:** Read to identify tested approaches and corrections to earlier conclusions.
- **Important correction:** The ledger explicitly retracts an earlier overstatement of information-theoretic impossibility and uses the narrower “OTP-class” description. Treat its experimental claims as claims to reproduce, not as independent proof.

## S-003 — Upstream provenance statement
- **URL:** https://github.com/Dukotah/cicada3301/blob/055e8d0ffcdfd777a3c65fbe62699649ed065447/PROVENANCE.md
- **Type:** Author-provided provenance and methodology statement.
- **Use:** Context for the scope of the upstream project's claims. Not independent corroboration.

## Source handling rules
- Preserve original artifacts unchanged; record source URLs, pinned revisions, and hashes.
- Distinguish original puzzle artifacts from community transcriptions and analysis.
- Do not infer a license for puzzle images or transcriptions from the upstream code license.
- A claim in a solver repository is a lead until independently reproduced.

## S-004 — LP2 page image, first page of the second part
- **URL:** https://github.com/krisyotam/cicada3301/blob/main/liber-primus/pages/17.jpg
- **Repository:** krisyotam/cicada3301
- **Path:** liber-primus/pages/17.jpg
- **Git blob SHA:** abab573f7a3786f46fe4fab17d5f2dcf2476136b
- **Type:** Community-hosted copy of a Liber Primus page image; not the original hosting endpoint.
- **Use:** Limited visual spot-check in EXP-002. Do not treat this one-page check as an independent full transcription.

## S-005 — 2015 rune transcription witness
- **URL:** https://github.com/resvolver/c1cada/blob/420a2f4d217c550eaf60dbfcab0f405fb919f02c/translation/liber_primus.rne
- **Repository:** resvolver/c1cada
- **Commit:** 420a2f4d217c550eaf60dbfcab0f405fb919f02c
- **GitHub author/committer timestamp:** 2015-01-23T17:56:18Z
- **Verification caveat:** Commit is unsigned; timestamp is repository metadata, not a trusted timestamp.
- **Use:** Direct rune-stream comparison in EXP-003.

## S-006 — Current comparison transcription
- **URL:** https://github.com/krisyotam/cicada3301/blob/ccb069b25cce2cf1aa590ce9bdc88a51715c6a0d/liber-primus/runes-text.txt
- **Repository:** krisyotam/cicada3301
- **Pinned repository commit:** ccb069b25cce2cf1aa590ce9bdc88a51715c6a0d
- **Use:** Direct rune-stream comparison in EXP-003.

## S-007 — Page 33/35 image adjudication and crop method
- **Report:** https://github.com/Dukotah/cicada3301/blob/master/corpus/B-liber-primus/ADJUDICATION-pages33-35-images.md
- **Crop script:** https://github.com/Dukotah/cicada3301/blob/master/corpus/B-liber-primus/make_crops.py
- **Page manifest:** https://github.com/Dukotah/cicada3301/blob/master/corpus/B-liber-primus/PAGES.json
- **Type:** Secondary research report plus reproducible image-coordinate code.
- **Use:** Audited in EXP-004. Upstream glyph verdicts are not yet independently re-adjudicated by this project.
- **Caveat:** Upstream generated crops are gitignored; its report's SHA-1 provenance claims were read but not recomputed in EXP-004.

## S-008 — Published pp49–51 base-60 payload
- **Hex payload:** https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/pp49_51/canon_256.hex
- **Blob SHA:** faf1b00efab0b26903af20764a1d46e82be43a69
- **Provenance cross-check:** https://github.com/Wulfic/Cicada3301-Liber_Primus/blob/main/data/canonical/PROVENANCE.md
- **Type:** Community-canonicalized 256-byte interpretation of the LP2 pages 49–51 two-character tables.
- **Use:** Byte-level checksum/statistics audit in EXP-005.
- **Caveat:** This project has not yet independently re-read all 256 glyph pairs from primary page scans.

## S-009 — Grid inspector and I/l ambiguity analysis
- **Grid inspector:** https://cicadanotebook.com/files/grid_inspector_254.html
- **Cell data:** https://cicadanotebook.com/files/grid_cells_254.json
- **Session 337 report:** https://cicadanotebook.com/sessions/337.html
- **Date of cited report:** 2026-11-26.
- **Type:** Community research notebook with image-cell coordinates, two reader transcriptions, archive readings, and ambiguity notes.
- **Use:** EXP-006 reproduces the arithmetic invariance of the reported eight I/l ambiguities under a four-bin (64-byte) classification.
- **Caveat:** This is not a primary Cicada source. EXP-006 does not independently inspect all eight image crops or decide I versus l.

## S-010 — Round 19 image-adjudicated pp49–51 payload
- **Binary:** https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/round19/C1/payload_resolved.bin
- **Adjudication report:** https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/round19/C1/RESULTS.md
- **Type:** Community image-based glyph adjudication and resolved binary artifact.
- **Use:** EXP-007 byte-for-byte cross-check of our 256-byte input against the later resolved artifact.
- **Result:** Exact equality at all 256 positions; SHA-256 `3b9b07d9a26e6d55c432d94d2661fdff3c2b348daed06821f2bdb23184a4b290`.
- **Caveat:** Secondary research artifact, not an original Cicada-authored explanation.

## S-011 — LP2 pages 49–51 scans shown by the grid inspector
- **Page 49:** https://cicadanotebook.com/files/66.jpg
- **Page 50:** https://cicadanotebook.com/files/67.jpg
- **Page 51:** https://cicadanotebook.com/files/68.jpg
- **Cell dataset:** https://cicadanotebook.com/files/grid_cells_254.json
- **Segmentation notes:** https://cicadanotebook.com/sessions/245.html
- **Type:** Community-hosted page scans and secondary cell transcription/segmentation notes.
- **Use:** Limited first-row visual consistency check in EXP-008.
- **Caveat:** The scans and cell dataset are published by the same notebook; this is not an independent transcription or original-image hash verification.
