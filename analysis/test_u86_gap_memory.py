#!/usr/bin/env python3
"""EXP-013: lagged autocorrelation of U86 inter-doublet gaps vs matched null."""
import argparse, math
from pathlib import Path

RUNES="ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ"
RUNE_TO_IDX={r:i for i,r in enumerate(RUNES)}
N,K=12956,86

class XorShift32:
    def __init__(self,seed): self.s=seed & 0xffffffff or 1
    def randrange(self,n):
        s=self.s; s^=(s<<13)&0xffffffff; s^=s>>17; s^=(s<<5)&0xffffffff
        self.s=s&0xffffffff
        return int((self.s/4294967296.0)*n)
    def shuffle(self,a):
        for i in range(len(a)-1,0,-1):
            j=self.randrange(i+1); a[i],a[j]=a[j],a[i]

def load(path):
    raw=Path(path).read_text(encoding="utf-8")
    segs=[s for s in raw.split("%") if any(c in RUNE_TO_IDX for c in s)][:55]
    x=[RUNE_TO_IDX[c] for s in segs for c in s if c in RUNE_TO_IDX]
    if len(x)!=N: raise ValueError(f"expected {N} runes, got {len(x)}")
    sites=[i for i in range(len(x)-1) if x[i]==x[i+1]]
    if len(sites)!=K: raise ValueError(f"expected {K} doublets, got {len(sites)}")
    return x,sites

def matched_gaps(source,seed):
    rng=XorShift32(seed)
    while True:
        y=source.copy(); rng.shuffle(y)
        bad=[i for i in range(len(y)-1) if y[i]==y[i+1]]
        passes=0
        while len(bad)>K and passes<200000:
            passes+=1; i=bad[rng.randrange(len(bad))]; j=0
            for _ in range(60):
                j=2+rng.randrange(len(y)-4)
                if abs(j-i)<3: continue
                a,b=y[i+1],y[j]
                right=y[i+2] if i+2<len(y) else None
                if b!=y[i] and b!=right and a!=y[j-1] and a!=y[j+1] and a!=b:
                    y[i+1],y[j]=b,a; break
            lo=max(0,min(i,j)-2); hi=min(len(y)-1,max(i,j)+2)
            bad=[k for k in bad if not(lo<=k<=hi) and y[k]==y[k+1]]
            bad += [k for k in range(lo,hi) if y[k]==y[k+1]]
            bad=sorted(set(bad))
        sites=[i for i in range(len(y)-1) if y[i]==y[i+1]]
        if len(sites)==K:
            return [sites[i+1]-sites[i] for i in range(K-1)]

def corr(a,lag):
    n=len(a)-lag
    left,right=a[:n],a[lag:]
    ml=sum(left)/n; mr=sum(right)/n
    num=sum((left[i]-ml)*(right[i]-mr) for i in range(n))
    vl=sum((v-ml)**2 for v in left); vr=sum((v-mr)**2 for v in right)
    return num/math.sqrt(vl*vr)

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--corpus",required=True)
    ap.add_argument("--draws",type=int,default=1000)
    args=ap.parse_args()
    x,sites=load(args.corpus)
    gaps=[sites[i+1]-sites[i] for i in range(K-1)]
    lags=range(1,11)
    observed=[corr(gaps,l) for l in lags]
    obsmax=max(abs(v) for v in observed)
    exceed=[0]*10; scan=0
    for d in range(args.draws):
        g=matched_gaps(x,9001+d)
        cs=[corr(g,l) for l in lags]
        for i,c in enumerate(cs):
            if abs(c)>=abs(observed[i]): exceed[i]+=1
        if max(abs(c) for c in cs)>=obsmax: scan+=1
    add=lambda n:(n+1)/(args.draws+1)
    print("runes",len(x),"doublets",len(sites),"gaps",len(gaps))
    print("observed_lag_correlations",{i+1:round(v,6) for i,v in enumerate(observed)})
    print("per_lag_add_one_p",{i+1:round(add(v),6) for i,v in enumerate(exceed)})
    print("max_abs_lag_1_to_10",round(obsmax,6))
    print("scan_adjusted_add_one_p",round(add(scan),6))
    print("draws",args.draws,"seeds",f"9001..{9000+args.draws}")
    print("Null: histogram-preserving shuffle plus Round 44 B3 exact-86-site repair; xorshift32 RNG.")

if __name__=="__main__": main()
