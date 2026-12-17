# EXP-007 — Final payload provenance cross-check and low-six-bit audit

**Date:** 2026-12-17  
**Status:** Byte-for-byte provenance cross-check passed; descriptive low-six-bit statistics recorded. No cryptanalytic signal claimed.

## Question

Does the 256-byte payload used in this project match the later image-adjudicated binary, and do its low six bits show an obvious distributional or short-lag pattern?

## Sources

- This project's input: `Dukotah/cicada3301/liber-primus/analysis/pp49_51/canon_256.hex`.
- Later adjudicated binary: `Dukotah/cicada3301/liber-primus/analysis/round19/C1/payload_resolved.bin`.
- Adjudication report: https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/round19/C1/RESULTS.md
- Campaign VII history and initial payload characterization: https://github.com/Dukotah/cicada3301/blob/master/liber-primus/analysis/pp49_51/CAMPAIGN-VII-FINDINGS.md

## Provenance result

The repository's `canon_256.hex` was fetched and decoded as 256 bytes. The Round 19 `payload_resolved.bin` was independently fetched and decoded from GitHub's base64 file response. The two byte sequences are **identical at all 256 positions**.

SHA-256: `3b9b07d9a26e6d55c432d94d2661fdff3c2b348daed06821f2bdb23184a4b290`.

This matters because the earlier Campaign VII report is historical: Round 19 C1 later adjudicated all 11 conflicting cells from image evidence. Its report says the six pre-registered disputed cells kept the majority-vote bytes, while three of the other five token-split cells changed (indices 45, 50, 246). Our payload matches the later resolved binary, not the superseded early stream.

## Low-six-bit diagnostic

For each byte `b`, the diagnostic studies `b & 63`. It records the 64-bin histogram, Pearson chi-square against an ideal uniform histogram (expected count 4 per bin), mean/variance, bit-plane one-counts, and Pearson autocorrelation at lags 1–16.

Observed on the 256-byte payload:

- 64-bin chi-square: **73.5** on 63 degrees of freedom (asymptotic p ≈ **0.172**).
- Distinct low-six-bit values: **64**; bin counts range from **0 to 9**.
- Mean: **31.9297**; population variance: **359.1122**.
- Lag-1 autocorrelation: **−0.0060**.
- Largest absolute autocorrelation among lags 1–16: **0.1724** (at lag 7).
- Ones by bit plane, from least to most significant: **122, 120, 129, 126, 129, 132** out of 256.

These are descriptive diagnostics, not a proof of randomness. The 64-bin chi-square is not significant at conventional thresholds; looking across many lags also creates a multiple-testing issue. The small sample and possible cell-reading uncertainty further limit inference.

## Relation to prior work

This is not a new discovery that the payload is random or encrypted. Upstream Campaign VII reports a high-entropy 2048-bit object and null tests of its proposed key uses. Round 11 reports a control-validated negative for digit-plane/value-channel hypotheses. Round 19 C1 documents the image-based adjudication and final byte stream. We record this check to align our corpus with the later resolved artifact and to avoid repeating already-closed attacks.

## Reproduction

Save the resolved 256-byte file as `canon_256.bin` and run:

```bash
python3 analysis/low6_audit.py canon_256.bin
```

The script refuses any input whose length or SHA-256 differs from the pinned payload.
