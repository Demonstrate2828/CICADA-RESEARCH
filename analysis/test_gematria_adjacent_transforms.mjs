#!/usr/bin/env node
// EXP-032: adjacent Gematria-prime pair transforms within segmented words.
// Usage: node analysis/test_gematria_adjacent_transforms.mjs path/to/PAGES.json
import fs from "node:fs";
const data=JSON.parse(fs.readFileSync(process.argv[2]??"PAGES.json","utf8"));
const primes=data.gematria_primus.map(x=>x.prime);
const pages=data.pages.filter(p=>p.page_index<=55&&p.rune_indices?.length).map(p=>({indices:p.rune_indices,lengths:p.segment_boundaries.word_lengths}));
for(const p of pages)if(p.lengths.reduce((a,b)=>a+b,0)!==p.indices.length)throw Error("word-length coverage mismatch");
const names=["difference_mod29","sum_mod29","product_mod29","xor_mod29"];
function evaluate(input){
 const counts=names.map(()=>Array(29).fill(0));let pairs=0;
 for(const p of input){let at=0;for(const len of p.lengths){
  for(let j=0;j<len-1;j++){
   const a=primes[p.indices[at+j]],b=primes[p.indices[at+j+1]];
   const v=[((b-a)%29+29)%29,(a+b)%29,(a*b)%29,(a^b)%29];
   for(let k=0;k<4;k++)counts[k][v[k]]++;pairs++;
  }at+=len;
 }}
 const stats=counts.map(h=>{const e=pairs/29;return {chi_square:h.reduce((s,c)=>s+(c-e)**2/e,0),min_count:Math.min(...h),max_count:Math.max(...h),counts:h};});
 return {pairs,stats};
}
const observed=evaluate(pages),observedMax=Math.max(...observed.stats.map(s=>s.chi_square));
let seed=0x320032;function randomUint32(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
const draws=12000;let scanExceedances=0,totalMax=0;const individual=Array(4).fill(0);
for(let z=0;z<draws;z++){
 const shuffled=pages.map(p=>{const a=p.indices.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(randomUint32()/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]];}return {indices:a,lengths:p.lengths};});
 const result=evaluate(shuffled),mx=Math.max(...result.stats.map(s=>s.chi_square));totalMax+=mx;
 if(mx>=observedMax)scanExceedances++;
 for(let k=0;k<4;k++)if(result.stats[k].chi_square>=observed.stats[k].chi_square)individual[k]++;
}
console.log(JSON.stringify({experiment:"EXP-032",pages:pages.length,runes:pages.reduce((s,p)=>s+p.indices.length,0),
 words:pages.reduce((s,p)=>s+p.lengths.length,0),within_word_adjacent_pairs:observed.pairs,
 transforms:names,observed:observed.stats,scan_statistic:observedMax,null_mean_scan_max:totalMax/draws,
 draws,scan_exceedances:scanExceedances,scan_adjusted_add_one_p:(scanExceedances+1)/(draws+1),
 per_transform_exceedances:individual,seed:"0x320032",
 null:"Independently shuffle rune identities within each page, preserving its exact rune histogram and word-length slots; recompute all four 29-bin transform distributions.",
 caveat:"The null preserves page marginals and segmentation but destroys within-word ordering. This tests these four specified pair transforms only; it is not a general test of all possible ciphers."},null,2));
