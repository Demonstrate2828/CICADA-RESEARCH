# CICADA-RESEARCH

Independent, reproducible investigation of the Cicada 3301 puzzles, with emphasis on the Liber Primus.

## Research principles

- No claim is accepted because an AI, solver, blog, or repository states it.
- Every result must include the exact input, method, parameters, output, and a reproducible script where practical.
- Separate **verified facts**, **observations**, **hypotheses**, and **speculation**.
- Preserve original artifacts unchanged; record source URLs, hashes, and acquisition dates.
- Negative results are useful only when the tested search space and parameters are documented.
- Do not describe the puzzle as solved unless an independent verifier can reproduce the plaintext and its validation.

## Workspace

- `data/` — manifests and provenance for source artifacts. Large binary files may be linked rather than duplicated.
- `liber-primus/` — rune transcription, page references, and page-level notes.
- `analysis/` — cryptanalysis scripts and notebooks.
- `experiments/` — reproducible experiment records.
- `findings/` — verified results and carefully qualified conclusions.
- `sources/` — source register and archive notes.

## Current status (2026-12-17)

- Source register started with a pinned community corpus and upstream research ledger.
- EXP-001 cross-checked the 12,956-symbol sample against the upstream inventory: pages 0–54 are unsolved; the final two records are solved pages. The JSON per-record status fields are stale and must not be trusted alone.
- A small standard-library statistics tool is available at `analysis/rune_stats.py`.
- EXP-002 records a limited visual spot-check of the first LP2 page image against the transcription; it is not a full independent transcription.
- EXP-003 directly compared the 2015 and current 13,136-rune transcriptions: exact match after three documented Unicode alias normalizations. They are not independent witnesses.
- `analysis/compare_transcriptions.py` reproduces the rune-stream comparison using only Python's standard library.
- EXP-004 audited the upstream page-33/35 glyph-adjudication method. Its conclusions remain pending independent image-hash and crop replication; we do not claim visual verification yet.
- EXP-005 independently recomputed the checksum and byte statistics of the pp49–51 base-60 payload. It found a one-byte discrepancy in the upstream prose's ASCII-printable count (103 vs 102); see the experiment for the exact method and caveats.
- `analysis/inspect_grid_payload.py` checks a local copy of the published 256-byte hex payload.
- EXP-006 exhaustively enumerates all 256 I/l assignments for the eight reported ambiguous cells on LP2 pages 49–50. Their four-bin (64-byte) labels are invariant; this does not resolve the glyphs or test lower-bit structure.
- `analysis/check_grid_il_invariance.py` reproduces the arithmetic check with Python's standard library.
- EXP-007 fetched the later image-adjudicated `payload_resolved.bin` and compared it byte-for-byte with our 256-byte input: all 256 bytes match (SHA-256 `3b9b07d9a26e6d55c432d94d2661fdff3c2b348daed06821f2bdb23184a4b290`). A descriptive low-six-bit audit found no obvious distributional signal; it is not a new cryptanalytic result.
- EXP-006's I/l four-bin invariance is an arithmetic reproduction only; later upstream image adjudication resolves the relevant disputed glyphs. See EXP-007.
- EXP-008 visually checked the first row on each of the three pp49–51 grid scans against the notebook cell dataset. This confirms limited scan/data ordering consistency only; it is not an independent 256-cell transcription.
- EXP-009 was corrected after checking later upstream rounds: 761.mp3 literal bytes and derived audio channels have already been tested under skip-aware instruments, but only sampled offset coverage for literal-byte reductions. A narrow dense-offset gap remains documented; the MP3 bytes were not available from the public repository path during this session, so no new sweep or decryption claim is made.
- EXP-010 independently reproduces the Round 44 U86 gap lag-1 autocorrelation from its published 85-value vector (Pearson +0.38002; Spearman +0.26805), checks leave-one-pair-out robustness, and adds a fixed-seed 200,000-draw permutation sensitivity test (p=0.00044). This is a descriptive confirmation, not a plaintext/key result; its null differs from the upstream site-matched null.
- No plaintext or key has been discovered. The stale status metadata is a data-quality issue, not a cryptographic solve.

## First milestones

1. Build a source manifest for the primary Cicada 3301 materials.
2. Obtain and hash the Liber Primus page images from a traceable source.
3. Establish an independently checked rune transcription.
4. Reproduce selected published results before attempting new attacks.
5. Record every experiment, including failed approaches, with scripts and parameters.

## Citing this work

When reporting a finding, cite the relevant file, commit, source artifact, and experiment ID. Distinguish an exact reproduction of prior work from an original result.

### EXP-011 — U86 single-change-point scan

Tested whether the U86 doublet-site rate can be summarized by one abrupt transition. A 479-cut scan (minimum segment 500 runes) with 20,000 fixed-seed conditional-uniform site-position surrogates found no significant single changepoint: best cut 4,575, rates 21/4,575 vs 65/8,381, scan-adjusted p=0.40563. This does not explain away EXP-010's gap autocorrelation; it only weakens the simple one-step regime hypothesis. See [report](experiments/EXP-011-u86-change-point-scan.md) and [script](analysis/scan_u86_change_point.py). Null limitation: this diagnostic uses uniform distinct positions, not upstream `site_matched_shuffle`.

### EXP-012 — U86 multiscale block-rate test

Tested fixed rune-block widths 250, 500, 1,000 and 2,000 against 1,000 histogram-preserving, exact-86-site surrogates following Round 44 B3's `site_matched_shuffle` repair logic. No excess block-rate heterogeneity was detected: global scan-adjusted p=0.79021 for maximum standardized block deviation and p=0.36464 for maximum dispersion. This narrows the EXP-010 interpretation: gap-order dependence is present, but coarse fixed-width block counts do not show corresponding rate overdispersion. See [report](experiments/EXP-012-u86-multiscale-rate.md) and [script](analysis/test_u86_multiscale_rate.py). The script requires the upstream rune corpus; its xorshift32 RNG is deterministic but differs from CPython's RNG.

### EXP-013 — U86 gap-memory audit

Tested gap autocorrelation at lags 1–10 against 1,000 histogram-preserving, exact-86-site surrogates following Round 44 B3's local-swap repair. Lag 1 remains unusual after max-statistic correction across ten lags: observed r=+0.38002, scan-adjusted empirical p=0.00500; a second 1,000-surrogate seed batch reproduced the scan p=0.00500. Lags 2–9 are not individually significant; this is a short-memory ordering anomaly under the tested null, not a decryption result. See [report](experiments/EXP-013-u86-gap-memory.md) and [script](analysis/test_u86_gap_memory.py).

### EXP-014 — independent RNG cross-check for U86

Re-ran the lag-1..10 gap-ACF scan with a separate JavaScript implementation and SplitMix32 RNG (1,000 histogram-preserving, exact-86-site surrogates using the Round 44 B3 repair structure). Observed lag-1 r=+0.38002; no surrogate reached the observed max-|ACF| across ten lags (add-one scan p=0.001 at 1,000-draw resolution). This reduces concern about an xorshift32-specific artifact, but does not rule out bias shared by the repair procedure. See [report](experiments/EXP-014-u86-independent-rng-check.md) and [script](analysis/verify_u86_splitmix.mjs).

### EXP-015 — direct-token U86 null (no Round 44 repair)

Constructed 300 alternative surrogates preserving the exact 29-rune histogram and exactly 86 non-overlapping doublet blocks, using randomized feasible token ordering rather than Round 44 local-swap repair. The observed max-|ACF| across lags 1–10 was exceeded by 2/300 surrogates (add-one scan p=0.00997). This is exploratory: the greedy sampler is not proven uniform and page boundaries are not preserved. See [report](experiments/EXP-015-u86-direct-token-null.md) and [script](analysis/test_u86_direct_token_null.mjs).

### EXP-016 — MCMC token-permutation null for U86

A symmetric random-transposition chain over valid token sequences (fixed exact rune histogram, 86 doublet tokens, and fixed per-rune pair counts) was run for 5,000,000 proposals. The observed lag-1 gap ACF (+0.38002) remained unusual; scan-adjusted add-one empirical p=0.01493 across lags 1–10 (2/200 samples). This avoids Round 44 local-swap repair, but remains conditional on one pair-count vector and one finite chain; connectivity/convergence are not proven. See [report](experiments/EXP-016-u86-token-mcmc.md) and [script](analysis/test_u86_token_mcmc.mjs).


### EXP-017 — U86 page-boundary audit

Re-examined the 86 doublet sites within the 55 rune-bearing page segments instead of treating the concatenated corpus as one continuous text. Of the 85 gaps, 41 cross page boundaries. The global lag-1 ACF (+0.38002) is based on 84 consecutive-gap pairs; only 21 consecutive-gap pairs remain when both gaps must lie wholly within the same page, and their pooled Pearson r is -0.04937. This is not a powered significance test, but it materially qualifies EXP-010 through EXP-016: the previously reported dependence is not established as page-local. A page-aware null preserving page-level constraints is required. See [report](experiments/EXP-017-u86-page-boundary-audit.md) and [script](analysis/audit_u86_page_boundaries.mjs).


### EXP-018 — page-stratified U86 null

Ran 5,000 page-independent token surrogates, preserving each of the 55 pages' exact rune histogram and exact doublet count. The observed pooled within-page lag-1 correlation is r=-0.04937 (21 pairs), with two-sided absolute-value empirical p=0.89202 under this exploratory null. This does not support a page-local version of the earlier global positive autocorrelation. The sampler is not proven uniform and power is low; see [report](experiments/EXP-018-u86-page-stratified-null.md) and [script](analysis/test_u86_page_stratified_null.mjs).


### EXP-019 — rune identity versus within-word position

Tested whether rune identity is associated with initial, interior, final, or singleton-word position across the 55 unsolved rune-bearing pages. The statistic was mutual information, compared against 5,000 page-stratified permutations preserving each page's rune histogram and exact word lengths. Observed MI=0.00420223 bits versus null mean 0.00480311; two-sided add-one p=0.40952. No unusual positional association was detected under this null. This is a narrow negative result, not evidence that the cipher has no structure. See [report](experiments/EXP-019-rune-word-position.md) and [script](analysis/test_rune_word_position.mjs).


### EXP-020 — adjacent rune pairs at word boundaries

Tested mutual information between ordered adjacent-rune pair identity and whether the adjacency crosses a word boundary. Across 12,901 pairs on 55 unsolved pages, observed MI=0.05036792 bits versus page-stratified null mean 0.05094539; two-sided add-one p=0.82224 (5,000 permutations preserving each page's rune histogram and word lengths). No unusual boundary-specific pair association was detected under this null. See [report](experiments/EXP-020-rune-boundary-pairs.md) and [script](analysis/test_rune_boundary_pairs.mjs).


### EXP-021 — rune identity versus line position

Tested mutual information between rune identity and line-initial/interior/final position across 55 unsolved pages (12,956 runes, 594 lines). 5,000 page-stratified permutations preserved each page's rune histogram and line layout. Observed MI=0.00614144 bits versus null mean 0.00314595; no permutation reached the observed statistic (upper-tail add-one p=0.000200). This is a positive structural signal under the tested null, not a decryption; independent image/transcription replication is needed. See [report](experiments/EXP-021-rune-line-position.md) and [script](analysis/test_rune_line_position.mjs).


### EXP-022 — rune-specific line-edge enrichment

Followed up EXP-021 by testing all 29 runes at line starts and ends, with family-wise correction across 58 comparisons. Two sets of 12,000 page-stratified permutations estimated per-rune null moments and the max-|Z| distribution. The largest deviation was rune index 28 (ᛠ / EA) at line starts: 38 observed vs 21.19 expected, z=3.798; max-statistic adjusted add-one p=0.01483. This is a statistical anomaly under the chosen null, not a decryption; independent image-level verification of line boundaries and rune readings is still required. See [report](experiments/EXP-022-rune-line-edge-enrichment.md) and [script](analysis/test_rune_line_edge_enrichment.mjs).


### EXP-023 — visual spot-check of EA line starts

Inspected six high-contribution original page scans (LP2 pages 17, 34, 37, 41, 43, 44; scans 34, 51, 54, 58, 60, 61). The visible line counts agree with the corpus segmentation, and 14 EA line-initial readings across these selected pages visually match the scans. This is partial, outcome-informed image-level corroboration, not an audit of all 38 occurrences or proof of intentional encoding. The canonical rune transcription in the image repository shares community lineage with other transcriptions; only the image reading is a separate check. See [EXP-023](experiments/EXP-023-visual-ea-line-start-audit.md).


EXP-023 follow-up artifact: [EA line-start audit manifest](data/EA-LINE-START-AUDIT.csv) lists all 38 occurrences with LP2 page, scan, line number and rune offset; six pages (14 occurrences) are marked visually checked. Rebuild with [the manifest script](analysis/build_ea_line_start_audit.mjs) and the pinned PAGES.json source.


### EXP-024 — complete first-pass EA image audit

Visually inspected all 38 predicted EA line-initial sites against the corresponding scans: 38 matched, no visible mismatches recorded. This was an unblinded first-pass review by the same analyst, not independent second-reader adjudication. No transcription changes were made, so EXP-022 statistics are unchanged. The next validation must use randomized crops and a blinded second reader. See [EXP-024](experiments/EXP-024-complete-ea-image-audit.md) and the [updated audit manifest](data/EA-LINE-START-AUDIT.csv).


### EXP-025 — blinded second-reader review kit

Prepared a randomized 76-row review sheet: 38 EXP-022 EA target line starts plus one same-page non-EA control for each, with a separate answer key. A second reader should receive only the blind CSV and record glyph readings/confidence before the key is opened. This is a review instrument, not a completed independent replication. See [instructions](experiments/EXP-025-blinded-ea-review-kit.md), [blind sheet](data/EA-LINE-START-BLIND.csv), and [sealed key](data/EA-LINE-START-KEY.csv).


### EXP-026 — blinded review kit integrity

Validated the 76-row blind sheet and separate key against the pinned PAGES.json: 38 EA targets and 38 non-EA same-page controls, unique IDs, correct scan mapping, and exact line/offset agreement. No structural mismatches. This confirms the review instrument is correctly keyed; it does not validate glyph readings. EXP-025 still requires a second reader. See [EXP-026](experiments/EXP-026-blind-review-kit-integrity.md).
