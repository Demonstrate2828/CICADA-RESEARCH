#!/usr/bin/env python3
"""EXP-011: scan for one abrupt change in U86 doublet-site rate.

Pure Python 3. The conditional null places K=86 distinct sites uniformly in
N=12,956 positions, preserving the total site count. This is deliberately a
simple diagnostic null, NOT the upstream site_matched_shuffle null.
"""
import bisect
import math
import random

N = 12956
K = 86
MIN_SEGMENT = 500
CUT_STEP = 25
DRAWS = 20000
SEED = 3301
POSITIONS = [
    121,206,455,652,781,908,931,978,1037,1590,1980,2015,2025,2191,2240,
    2344,2579,2739,3139,3851,4388,4579,4606,4671,4712,4773,5074,5260,
    5475,5633,5770,5777,5824,5835,5969,6019,6080,6223,6322,6364,6541,
    6610,6616,6649,6755,7117,7143,7169,7231,7380,7568,7868,7942,8111,
    8141,8195,8308,8384,8630,8637,8699,8725,8775,8933,9595,9916,10139,
    10165,10507,10568,10611,10749,10760,10841,10953,11102,11188,11343,
    11598,11658,11844,12114,12373,12667,12803,12938,
]


def bernoulli_loglik(k, n):
    if k == 0 or k == n:
        return 0.0
    p = k / n
    return k * math.log(p) + (n-k) * math.log1p(-p)


def scan(positions, cuts, null_ll):
    best = (-1.0, None, None)
    for cut in cuts:
        left = bisect.bisect_left(positions, cut)
        gain = (bernoulli_loglik(left, cut)
                + bernoulli_loglik(len(positions)-left, N-cut)
                - null_ll)
        if gain > best[0]:
            best = (gain, cut, left)
    return best


def main():
    assert len(POSITIONS) == K
    assert POSITIONS == sorted(set(POSITIONS))
    cuts = list(range(MIN_SEGMENT, N-MIN_SEGMENT+1, CUT_STEP))
    null_ll = bernoulli_loglik(K, N)
    observed = scan(POSITIONS, cuts, null_ll)
    rng = random.Random(SEED)
    exceed = 0
    for _ in range(DRAWS):
        surrogate = sorted(rng.sample(range(N), K))
        if scan(surrogate, cuts, null_ll)[0] >= observed[0]:
            exceed += 1
    p = (exceed + 1) / (DRAWS + 1)
    cut, left = observed[1], observed[2]
    right = K-left
    rate_left = left/cut
    rate_right = right/(N-cut)
    print(f"sites={K}; stream_length={N}; cuts={len(cuts)}; step={CUT_STEP}")
    print(f"best_cut={cut}; left_sites={left}; right_sites={right}")
    print(f"left_rate={rate_left:.8f}; right_rate={rate_right:.8f}")
    print(f"rate_ratio={rate_right/rate_left:.6f}")
    print(f"2*loglik_gain={2*observed[0]:.6f}")
    print(f"null_draws={DRAWS}; exceedances={exceed}; add_one_p={p:.8f}")
    print("NULL LIMIT: uniform distinct site positions, fixed total K; "
          "not site_matched_shuffle.")


if __name__ == "__main__":
    main()
