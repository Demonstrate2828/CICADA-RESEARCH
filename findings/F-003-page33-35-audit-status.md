# F-003 — Page 33/35 adjudication has a reproducible method, but our visual replication remains pending

**Status:** Upstream method audited; independent image verdict pending.  
**Experiment:** [EXP-004](../experiments/EXP-004-page33-35-adjudication-audit.md)

The upstream adjudication specifies exact page/rune coordinates, a same-line control glyph, image-line recovery, and assertions against the page transcription's line-break offsets. Its crop script is consistent with the positions described in the report.

However, the generated crop images are gitignored and were not available in the fetched repository; the named original image paths were not retrievable through the current GitHub contents endpoint. We therefore do not claim to have independently re-read the disputed glyphs. The upstream report's verdict remains a sourced claim pending our own image-byte hash verification and crop regeneration.

This distinction is deliberate: reproducible method is not the same as independently reproduced result.
