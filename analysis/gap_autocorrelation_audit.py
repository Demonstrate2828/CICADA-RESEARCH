#!/usr/bin/env python3
"""Independent descriptive audit of the published 85-gap U86 sequence.
Python standard library only. This is a permutation sensitivity check,
not a replacement for the upstream site-matched null.
"""
import math
import random

GAPS = [
85,249,197,129,127,23,47,59,553,390,35,10,166,49,104,235,160,400,712,537,
191,27,65,41,61,301,186,215,158,137,7,47,11,134,50,61,143,99,42,177,69,6,
33,106,362,26,26,62,149,188,300,74,169,30,54,113,76,246,7,62,26,50,158,662,
321,223,26,342,61,43,138,11,81,112,149,86,155,255,60,186,270,259,294,136,135
]

def pearson(a, b):
    ma, mb = sum(a)/len(a), sum(b)/len(b)
    da, db = [x-ma for x in a], [x-mb for x in b]
    den = math.sqrt(sum(x*x for x in da)*sum(x*x for x in db))
    return sum(x*y for x,y in zip(da,db))/den

def ranks(xs):
    order = sorted(range(len(xs)), key=xs.__getitem__)
    out = [0.0]*len(xs)
    i = 0
    while i < len(order):
        j = i+1
        while j < len(order) and xs[order[j]] == xs[order[i]]:
            j += 1
        rank = (i+1+j)/2.0
        for k in order[i:j]:
            out[k] = rank
        i = j
    return out

def main():
    x, y = GAPS[:-1], GAPS[1:]
    observed = pearson(x,y)
    spearman = pearson(ranks(x),ranks(y))
    leave = [pearson(x[:i]+x[i+1:], y[:i]+y[i+1:]) for i in range(len(x))]
    rng = random.Random(3301)
    draws = 200_000
    extreme = 0
    sample = list(GAPS)
    for _ in range(draws):
        rng.shuffle(sample)
        r = pearson(sample[:-1], sample[1:])
        if abs(r) >= abs(observed):
            extreme += 1
    p = (extreme+1)/(draws+1)
    print(f"n_gaps={len(GAPS)}")
    print(f"pearson_lag1={observed:.12f}")
    print(f"spearman_lag1={spearman:.12f}")
    print(f"leave_one_adjacent_pair_out_range=[{min(leave):.12f}, {max(leave):.12f}]")
    print(f"permutation_draws={draws}")
    print(f"two_sided_permutation_p={p:.12f} ({extreme} extremes)")
    print("NOTE: permutation null preserves the marginal gap multiset,")
    print("but is NOT the upstream site_matched_shuffle null.")
if __name__ == "__main__":
    main()
