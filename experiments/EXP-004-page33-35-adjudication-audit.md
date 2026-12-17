# EXP-004 — Audit of the page 33/35 glyph adjudication

- **Date (UTC):** 2026-12-17
- **Question:** Are the published page-33/page-35 transcription-conflict claims backed by a reproducible image-coordinate procedure, and what can we independently verify from the accessible repository files?
- **Primary research report:** `Dukotah/cicada3301/corpus/B-liber-primus/ADJUDICATION-pages33-35-images.md`
- **Supporting code:** `corpus/B-liber-primus/make_crops.py`
- **Page data:** `corpus/B-liber-primus/PAGES.json`
- **Status:** report and method audited; glyph verdicts not independently re-adjudicated from regenerated crops in this run.

## Claims under review

The upstream report claims three unsolved-page conflicts against the older `henkman/liberprimus` transcription:

| LP2 page | Rune index (zero-based) | Canon | Alternative |
|---|---:|---|---|
| 33 | 100 | ᛒ (B) | ᚹ (W) |
| 33 | 117 | ᛒ (B) | ᚹ (W) |
| 35 | 155 / 160 | ᚣ (Y) … ᛒ (B) | ᛒ (B) … ᚣ (Y) |

The report interprets page 35 as a five-position transposition, not a change in rune count.

## What was checked in this audit

1. Read the full adjudication report and its stated evidence.
2. Read the crop-generation script and confirmed that it derives line bands from image pixels, locates glyph columns from pixel runs, and checks recovered line counts against `PAGES.json` line-break offsets before writing crops.
3. Confirmed the script's declared targets and positions match the report's disputed positions, including a same-line W control at page 33 rune 115.
4. Read the conflict ledger and gap register. They classify these as image-adjudicated claims and explicitly limit the conclusion to the three disputed positions, not all 13,136 runes.
5. Read the provenance manifest. It reports 56/56 image SHA-1 matches to its cited archived onion7 values. This run did not independently recompute those SHA-1 hashes from the original image bytes.

## Important limitation

The upstream report says its generated `crops/` directory is gitignored. The crop PNGs were therefore not available as committed files in the fetched repository. The original `liber-primus/data/relikd/p33.jpg` and `p35.jpg` paths named by the report were also not retrievable from the current GitHub contents endpoint in this run. I did not silently treat the report's visual conclusion as my own independent visual verification.

The report's method is reproducible in principle, but a full independent replication here still requires obtaining the exact page-image bytes, verifying their hashes, running the crop script with its dependencies, and inspecting the resulting crops.

## Current conclusion

- The upstream adjudication is internally specific and has a reproducible method, rather than relying only on an unreferenced visual assertion.
- The claimed readings are canon B at page 33 indices 100 and 117, and Y/B at page 35 indices 155/160.
- This audit has **not** independently proved those glyph readings. Treat them as a well-documented upstream result pending byte-for-byte image/crop replication.
- Nothing in this experiment decrypts Liber Primus or changes the unsolved rune stream.

## Next action

Acquire the exact p33/p35 primary image bytes from a verifiable mirror or archive, calculate SHA-1 locally against the published values, then regenerate and inspect the five crops. If the hashes do not match, stop and resolve provenance before adjudicating glyphs.
