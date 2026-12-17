# EXP-005 — Independent byte-level audit of the pp49–51 base-60 grid

- **Date (UTC):** 2026-12-17
- **Question:** What can be independently verified about the published 256-byte interpretation of the manuscript's two-character tables?
- **Primary data:** `Dukotah/cicada3301/liber-primus/analysis/pp49_51/canon_256.hex`
- **Blob SHA:** `faf1b00efab0b26903af20764a1d46e82be43a69`
- **Cross-check source:** `Wulfic/Cicada3301-Liber_Primus/data/canonical/PROVENANCE.md`
- **Method:** Retrieved the published hex payload independently and recomputed byte count, SHA-256, byte-frequency entropy, printable-byte count, longest printable run, and big-endian parity. Added a standard-library Python script to repeat these checks against a local copy of the hex file.
- **Status:** byte-level measurements independently reproduced; glyph transcription and the author's intent remain unverified by this experiment.

## Page structure

The object is not just the single blank-of-runes book page 50. It spans LP2 pages 49–51:
- page 49: 10×8 = 80 two-character tokens, alongside rune text;
- page 50: 13×8 = 104 tokens, no runic prose;
- page 51: 9×8 = 72 tokens, alongside rune text.

Total: 80 + 104 + 72 = 256 tokens. The published encoding maps the alphabet `0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwx` to values 0–59 and decodes each pair as `60 × first_digit + second_digit`.

## Recomputed results

| Measurement | Our result |
|---|---:|
| Payload length | 256 bytes |
| SHA-256 | `3b9b07d9a26e6d55c432d94d2661fdff3c2b348daed06821f2bdb23184a4b290` |
| Distinct byte values | 161 |
| Shannon entropy | 7.169654589725 bits/byte |
| ASCII-printable bytes (0x20–0x7E) | 103 / 256 (40.2344%) |
| Longest printable run | 5 bytes |
| Last byte | `0x50` |
| Big-endian integer parity | even |

The SHA-256, number of distinct byte values, entropy, and longest printable run match the upstream canonical provenance. **One small discrepancy:** our explicit count gives 103 printable bytes, whereas the Campaign VII prose says 102/256. This may be a stale count or a different boundary convention; because ASCII printable is conventionally 0x20–0x7E, the exact byte-level count from the committed payload is 103. This one-byte discrepancy does not change the broad conclusion that the payload is not readable ASCII text.

The big-endian integer is certainly composite because its final byte is `0x50`, so it is even and greater than 2. This rules out the interpretation of the full byte string as an odd prime; it does not rule out every possible number-theoretic role for the bytes.

## Interpretation

The payload is a 256-byte high-entropy binary object under the published base-60 interpretation. It does not look like ordinary ASCII plaintext. These measurements do not identify whether the object is a key, ciphertext, random-looking data, or a structured binary artifact. High entropy alone cannot prove a one-time pad.

The upstream research reports additional tests against candidate key uses and external ciphers. Those are reported as prior work, not claimed as our own execution here.

## Reproduction

Run:

```bash
python analysis/inspect_grid_payload.py canon_256.hex
```

The script verifies the 256-byte length and expected SHA-256 before reporting statistics. It intentionally does not claim to transcribe the source glyphs: that still requires image-level validation of all 256 token cells, especially the six contested case-sensitive readings.
