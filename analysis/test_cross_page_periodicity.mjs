#!/usr/bin/env node
// EXP-034: within-page rune autocorrelation at lags 2..32 and page-join matches.
// Usage: node analysis/test_cross_page_periodicity.mjs path/to/PAGES.json
import fs from "node:fs";
const data=JSON.parse(fs.readFileSync(process.argv[2]??"PAGES.json","utf8"));
const pages=data.pages.filter(p=>p.page_index<=55&&p.rune_indices?.length).map(p=>p.rune_indices);
const maxLag=32,draws=5000;
function lagMatches(input){const out=Array(maxLag+1).fill(0);for(const a of input)for(let lag=2;lag<=maxLag;lag++)for(let i=0;i+lag<a.length;i++)if(a[i]===a[i+lag])out[lag]++;return out;}
function joins(input){let n=0;for(let i=0;i<input.length-1;i++)if(input[i].at(-1)===input[i+1][0])n++;return n;}
const observed=lagMatches(pages),observedJoins=joins(pages);
let seed=0x340035;function randomUint32(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
const sums=Array(maxLag+1).fill(0),sumsq=Array(maxLag+1).fill(0),samples=[];
for(let b=0;b<draws;b++){
 const shuffled=pages.map(p=>{const a=p.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(randomUint32()/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;});
 const c=lagMatches(shuffled);samples.push(c);
 for(let lag=2;lag<=maxLag;lag++){sums[lag]+=c[lag];sumsq[lag]+=c[lag]*c[lag];}
}
const mean=Array(maxLag+1).fill(0),sd=Array(maxLag+1).fill(0),z=Array(maxLag+1).fill(0);
for(let lag=2;lag<=maxLag;lag++){mean[lag]=sums[lag]/draws;sd[lag]=Math.sqrt(Math.max(0,(sumsq[lag]-sums[lag]*sums[lag]/draws)/(draws-1)));z[lag]=(observed[lag]-mean[lag])/sd[lag];}
const maxAbs=Math.max(...z.slice(2).map(Math.abs));let exceed=0;
for(const c of samples){let mx=0;for(let lag=2;lag<=maxLag;lag++)mx=Math.max(mx,Math.abs((c[lag]-mean[lag])/sd[lag]));if(mx>=maxAbs)exceed++;}
let joinSum=0,noJoinAtLeastAsRare=0;const joinDraws=20000;
for(let b=0;b<joinDraws;b++){
 const shuffled=pages.map(p=>{const a=p.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(randomUint32()/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;});
 const c=joins(shuffled);joinSum+=c;if(c<=observedJoins)noJoinAtLeastAsRare++;
}
console.log(JSON.stringify({experiment:"EXP-034",pages:pages.length,runes:pages.reduce((s,p)=>s+p.length,0),
 within_page_lags:"2..32",observed_matches_by_lag:observed.slice(2),null_mean_by_lag:mean.slice(2),z_by_lag:z.slice(2),
 max_abs_z:maxAbs,lag_draws:draws,scan_exceedances:exceed,scan_adjusted_add_one_p:(exceed+1)/(draws+1),
 page_joins:pages.length-1,observed_equal_symbol_joins:observedJoins,join_null_mean:joinSum/joinDraws,
 join_draws:joinDraws,probability_null_joins_le_observed:(noJoinAtLeastAsRare+1)/(joinDraws+1),
 null:"Independently shuffle rune identities within each page, preserving each page's rune histogram; word boundaries are ignored for this position-based test.",
 seeds:{lags:"0x340035",joins:"continuing deterministic Xorshift32 stream"},
 caveat:"Lag 1 is deliberately excluded because adjacent-doublet suppression was already studied in earlier experiments. This tests within-page lags only; it cannot detect an arbitrary cryptographic period outside 2..32."},null,2));
