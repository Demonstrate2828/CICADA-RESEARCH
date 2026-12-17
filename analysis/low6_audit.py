#!/usr/bin/env python3
"""Audit the low six bits of the final pp49–51 payload.
Uses only the Python standard library. Input: 256 raw bytes.
"""
import hashlib
import math
import statistics
import sys
from collections import Counter

EXPECTED_SHA256 = "3b9b07d9a26e6d55c432d94d2661fdff3c2b348daed06821f2bdb23184a4b290"

def corr(a, b):
    ma, mb = statistics.mean(a), statistics.mean(b)
    num = sum((x-ma)*(y-mb) for x, y in zip(a, b))
    den = math.sqrt(sum((x-ma)**2 for x in a) * sum((y-mb)**2 for y in b))
    return num / den if den else 0.0

def main():
    if len(sys.argv) != 2:
        raise SystemExit("usage: python3 analysis/low6_audit.py canon_256.bin")
    raw = open(sys.argv[1], 'rb').read()
    digest = hashlib.sha256(raw).hexdigest()
    if len(raw) != 256 or digest != EXPECTED_SHA256:
        raise SystemExit(f"input mismatch: bytes={len(raw)} sha256={digest}")
    x = [v & 63 for v in raw]
    hist = Counter(x)
    chi2 = sum((hist.get(v, 0)-4)**2/4 for v in range(64))
    print(f'bytes={len(raw)} sha256={digest}')
    print(f'low6_mean={statistics.mean(x):.6f} low6_variance={statistics.pvariance(x):.6f}')
    print(f'low6_chi_square_uniform_64={chi2:.6f} df=63')
    print(f'low6_distinct_values={len(hist)} min_count={min(hist.get(v,0) for v in range(64))} max_count={max(hist.get(v,0) for v in range(64))}')
    print('low6_histogram=' + ','.join(str(hist.get(v,0)) for v in range(64)))
    for lag in range(1, 17):
        print(f'lag_{lag:02d}_pearson={corr(x[:-lag], x[lag:]):.6f}')
    for bit in range(6):
        ones = sum((v >> bit) & 1 for v in x)
        print(f'bit_{bit}_ones={ones}/256')

if __name__ == '__main__':
    main()
