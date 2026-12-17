# EXP-018 — page-stratified U86 null

Date: 2026-12-17  
Status: exploratory page-aware robustness test; no cryptanalytic result.

## Question

After EXP-017 showed that 41 of 85 global gaps cross page boundaries, does the within-page lag-1 gap correlation look unusual under a null that does not concatenate pages?

## Construction

Input: first 55 rune-bearing segments of the upstream corpus, 12,956 runes, 86 adjacent-equal sites.

For each page independently, every surrogate preserves:
- the page's exact rune histogram;
- the page's exact number of adjacent-equal sites;
- the page length.

Each doublet is represented as a length-two token; remaining runes are singleton tokens. The sampler selects per-rune pair counts by capacity-weighted sequential draws, arranges token labels using a randomized feasible greedy procedure, and forbids equal adjacent token labels. Thus no extra cross-token doublets appear. No gap is calculated across a page boundary.

This is a distinct page-stratified null. The greedy construction is not proven uniform over all valid arrangements, and pair-count allocation is randomized rather than conditioned on the observed per-rune pair counts.

## Observed statistic

From EXP-017:
- 44 gaps lie within pages;
- only 21 consecutive-gap pairs are wholly within the same page;
- pooled within-page lag-1 Pearson r = **-0.0493718**.

## Simulation

5,000 deterministic SplitMix32 draws; seed sequence starts at `0x17170000`.

- Null mean r: **-0.19859**
- Null SD: **0.17753**
- 2.5% / 97.5% quantiles: **-0.50913 / +0.18633**
- Lower-tail add-one empirical p: **0.80244**
- Two-sided absolute-value add-one empirical p: **0.89202**

The statistic is not unusual under this particular page-aware construction.

## Interpretation

The page-aware check does not reproduce the earlier positive global lag-1 anomaly as a within-page effect. The within-page observed correlation is near zero and lies comfortably inside this null distribution.

This does not prove that the 2013 puzzle has no structure. It means the prior EXP-010 through EXP-016 signal is not evidence for a page-local U86 short-memory effect. The global statistic mixes page-boundary gaps, and page-stratified analysis has only 21 lag-1 pairs, giving limited power.

A stronger follow-up would require an independently justified, preferably uniform conditional sampler and more informative page-level statistics. No key, plaintext, or decryption has been found.

## Reproduction

```bash
node analysis/test_u86_page_stratified_null.mjs /path/to/krisyotam_runes.txt 5000
```
