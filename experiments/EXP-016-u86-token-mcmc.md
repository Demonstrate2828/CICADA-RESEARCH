# EXP-016 — MCMC token-permutation null for U86

Date: 2026-12-17  
Status: exploratory MCMC robustness test; not a decryption result.

## Purpose

EXP-015 used a randomized greedy token constructor. This experiment instead runs a
symmetric random-transposition Markov chain over valid token sequences, avoiding the
Round 44 local-swap repair and avoiding independent greedy draws as the final sampling
mechanism.

## State space and invariants

The 12,956-rune source contains 29 rune symbols and exactly 86 adjacent-equal sites.
Represent each doublet as a length-two token and every other rune as a singleton token.
The resulting sequence has 12,870 tokens.

This run fixes one per-rune pair-count vector:

`[2,4,4,1,1,4,3,1,3,6,2,5,2,1,3,4,2,2,1,4,4,2,3,3,2,4,4,4,5]`

It therefore fixes the exact multiset of token types and preserves the original rune histogram.
The chain proposes a uniformly selected pair of token positions and swaps the complete
tokens (rune label plus singleton/doublet flag). A proposal is accepted iff the resulting
token-label sequence has no equal adjacent labels. This guarantees exactly 86 doublets:
each doublet token contributes one internal equality, and adjacent equal token labels are
forbidden, so no additional equality can occur between tokens.

The proposal is symmetric. Accepting every proposal that remains in the valid state space
is a Metropolis chain with a uniform stationary distribution on each connected component
of that state space. Connectivity of the full state space is not proven here.

## Results

One chain, 5,000,000 proposals, sampled every 25,000 proposals:

- Accepted swaps: 4,176,186 (83.52%).
- Samples: 200.
- Fraction of token positions differing from the initial state at checkpoints: 93.31% minimum, 96.78% median, 96.99% maximum.
- Observed lag-1 gap ACF: +0.38002.
- MCMC null lag-1 mean: +0.00313; SD: 0.10211.
- Per-lag add-one empirical p-values (lags 1–10):
  `[0.00995, 0.83582, 0.19403, 0.24876, 0.10448, 0.87065, 0.56219, 0.94030, 0.69652, 0.08458]`.
- Maximum absolute ACF across lags 1–10: 2/200 samples reached or exceeded the observed maximum 0.38002.
- Scan-adjusted add-one empirical p: **0.01493**.
- 95th percentile of sampled maximum absolute ACF: 0.32042.

The script also reports the lag-1 autocorrelation of the sampled lag-1 ACF series as a basic
diagnostic of MCMC sample dependence. This diagnostic is not a full convergence proof.

## Interpretation

The lag-1 anomaly remains in the upper tail under a token-swap MCMC that preserves the
exact rune histogram and exact doublet count, and does not use Round 44's repair procedure.
The observed result is consistent with the earlier EXP-013/014 and EXP-015 finding that the
gap ordering contains an unusual local dependence under these tested nulls.

Do not interpret the empirical p-value as a final calibrated significance level. There is
one chain, one fixed pair-count vector, finite thinning, no proof that the valid state space
is connected, and no page-boundary constraints. High Hamming distance is encouraging but
does not by itself prove convergence or independence. The inference is conditional on the
chosen per-rune pair-count vector.

## Reproduction

```bash
node analysis/test_u86_token_mcmc.mjs /path/to/krisyotam_runes.txt 5000000 25000
```

Uses Node.js standard library only.
