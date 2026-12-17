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
