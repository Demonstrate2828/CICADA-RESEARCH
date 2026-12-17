# F-004 — The pp49–51 tables encode a 256-byte high-entropy payload under the published base-60 reading

**Status:** Byte-level measurements independently reproduced; image transcription not independently re-read.  
**Experiment:** [EXP-005](../experiments/EXP-005-grid-payload-audit.md)

The combined tables on LP2 pages 49–51 contain 80 + 104 + 72 = 256 two-character cells. Under the published base-60 alphabet and pair conversion, the committed payload is 256 bytes with SHA-256 `3b9b07d9a26e6d55c432d94d2661fdff3c2b348daed06821f2bdb23184a4b290`.

Our independent measurements reproduce 161 distinct byte values, 7.169654589725 bits/byte entropy, and a longest printable ASCII run of five bytes. We count 103 printable bytes (0x20–0x7E), one more than the 102 stated in Campaign VII prose; the exact count from the committed payload is recorded in EXP-005.

This establishes properties of the published byte interpretation, not Cicada's intent. It is not a decryption and does not prove an OTP.
