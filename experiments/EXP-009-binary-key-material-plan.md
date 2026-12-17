# EXP-009 — Reassessing period-correct binary key material

**Status:** hypothesis selection and protocol design; no decryption claim.

## Why revisit this

The strongest general lesson from the prior work is that repeated keyword/number sweeps have diminishing value. A more defensible lead is a *specific, historically released artifact* that Cicada itself described or used as data, tested with a decoder that matches the solved-page mechanism.

The PA-3 inventory in the Dukotah research repository distinguishes artifacts that were merely discussed from artifacts actually fed as key streams. It lists several binary/media candidates whose raw bytes were not fed to LP2 in that inventory:
- `761.mp3` (4,010,732 bytes): its poem and the number 1,595,277,641 were tested, but not the MP3 bytes as a mod-29 stream.
- `twitter.txt` (about 138 KB): the full hex tweet stream was not listed as an LP2 key input.
- the telnet `hint` hex block and `forest.raw` outputs: not listed as LP2 key inputs.
- `Interconnectedness.mp3`: not listed as a key input.

Source: https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/round10b/PA-3/ARTIFACT-INVENTORY.md

Important update: this is not a claim that the 2013 ISO pads remain untested. Later work recovered and tested `560.13` and the authoritative `_560.00`; another research project reports partial sweeps of `560.13` in Phase 60. See https://github.com/pnotisdev/cicada3301/blob/main/STATUS.md and https://github.com/Dukotah/cicada3301/blob/master/liber-primus/handoff/PARKED.md. We should not rerun those same tests blindly.

## Proposed experiment

Test only the remaining raw media/data candidates, in this order:

1. `761.mp3` raw bytes.
2. The decoded byte stream represented by `twitter.txt` (after validating its line format and reconstructing the exact 65-byte tweet records).
3. Cicada's `hint` hex payload and `forest.raw` bytes, if their exact source payloads can be recovered and hashed.
4. `Interconnectedness.mp3` raw bytes, only after recovering the original carrier and verifying its hash.

For each candidate:
- Preserve the original file and record SHA-256, byte length, acquisition URL, and extraction method.
- Convert bytes to candidate GP indices using pre-registered mappings only: byte mod 29; high/low 5-bit or nibble-derived maps only as separate hypotheses, not a post-hoc search.
- Use the exact validated skip-aware decoder and solved-page positive controls. Do not substitute rigid Vigenère or an English-only screen.
- Sweep offsets with a declared coverage fraction. Do not report a null as complete if only a few offsets were sampled.
- Compare against matched random byte streams of identical length and the same offset/search budget.
- A candidate is a lead only if it recovers a planted control, clears the pre-registered null threshold, and survives full-window and whole-section verification.

## Stop conditions

- If the raw artifact is missing or its provenance cannot be pinned, stop before analysis.
- If the decoder cannot recover planted solved-page controls at the exact offset, stop; the instrument is not licensed.
- If only a short-window score rises but the full window collapses into the null band, record a negative.
- Do not multiply mappings, offsets, signs, and filters until something looks good without correcting the multiple-testing null.

## What would count as progress

A reproducible plaintext fragment from an unsolved section, with the key offset and byte-to-rune mapping fixed before looking at that fragment, and with independent positive/null controls. Anything weaker is only a candidate, not a solve.

## Current conclusion

This is a plausible, bounded input-gap investigation—not evidence that the MP3 or tweet stream is the key. It is preferable to another generic cipher sweep because the candidates are tied to Cicada's own historical artifacts and have a concrete, falsifiable test.


## Correction after checking later upstream rounds (2026-12-17)

The original PA-3 inventory is historical and its statement that the raw `761.mp3` bytes had not been fed as a key is superseded by later work:

- Round 12/A1 tested literal byte-to-symbol reductions of `761.mp3`, but only a sampled fraction of offsets.
- Round 40/B3 re-decoded the CicadaOS-pad grids under the later skip-aware, multi-register instrument. For the CicadaOS pad family, including `761.mp3`, it reports 20,012,680 screened configurations and 0 flagged results; tested offset coverage is only 0.7817% of the dense offset space.
- Round 44/Wave 2/C7 tested decoded PCM and derived audio channels (onsets, spectral peaks, frame sizes, bitrate/metadata digits) for `761.mp3` and onion5 audio. It reports no crossers. It explicitly leaves dense single-byte literal-file offsets, the krisyotam re-encode, other PCM rates/channels, sub-stride offsets, PCM bit-planes, stereo L−R, phase, MFCC, spectrogram pixels, and interval/peak use as transposition/skip material outside coverage.

Therefore the defensible remaining lead is **not** “try the MP3 as a key from scratch.” It is a tightly scoped coverage gap: independently reproduce the exact upstream `761.mp3` bytes and hash, then assess whether a dense offset sweep over the still-uncovered literal-byte reductions is computationally and statistically licensed. The upstream corpus inventory says the MP3 is present locally, but the public repository Contents endpoint returned 404 for the stated path in this session; we do not currently possess the bytes in this workspace, so no sweep has been run.

The p27:93 U/B transcription dispute is already settled upstream in Round 33 B2 in favour of U; it is not an open task.

Sources checked:
- https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/round12/A1/RESULTS.md
- https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/round40/B3-english-era-grids/RESULTS.md
- https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/round44/W2-C7-audio/RESULTS.md
- https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/round33/B2-lp1-audit/RESULTS.md

**Revised status:** candidate review corrected; no new decryption result. Next gate is artifact acquisition + SHA-256 verification, then a pre-registered dense-offset feasibility/control study. Do not claim the dense-offset gap is a likely solve.
