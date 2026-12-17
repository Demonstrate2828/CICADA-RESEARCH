#!/usr/bin/env node
// EXP-031: Gematria prime values summed within segmented words, modulo 29.
// Usage: node analysis/test_gematria_word_sums.mjs path/to/PAGES.json
import fs from "node:fs";
const data=JSON.parse(fs.readFileSync(process.argv[2]??"PAGES.json","utf8"));
const prime=data.gematria_primus.map(x=>x.prime);
const pages=data.pages.filter(p=>p.page_index<=55&&p.rune_indices?.length).map(p=>{
 const values=p.rune_indices.map(i=>prime[i]%29);
 const lengths=p.segment_boundaries.word_lengths;
 if(lengths.reduce((a,b)=>a+b,0)!==values.length)throw Error("word-length coverage mismatch on page "+p.page_index);
 return {values,lengths};
});
function statistic(input){
 const counts=Array(29).fill(0);let words=0;
 for(const p of input){let at=0;for(const len of p.lengths){let sum=0;for(let j=0;j<len;j++)sum+=p.values[at++];counts[sum%29]++;words++;}}
 const expected=words/29;let chi=0;for(const c of counts)chi+=(c-expected)**2/expected;
 return {chi,counts,words};
}
const observed=statistic(pages);
let seed=0x30030;function randomUint32(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
const draws=10000;let exceedances=0,total=0,min=Infinity,max=-Infinity;
for(let b=0;b<draws;b++){
 const shuffled=pages.map(p=>{
  const values=p.values.slice();
  for(let i=values.length-1;i>0;i--){const j=Math.floor(randomUint32()/4294967296*(i+1));[values[i],values[j]]=[values[j],values[i]];}
  return {values,lengths:p.lengths};
 });
 const x=statistic(shuffled).chi;total+=x;if(x>=observed.chi)exceedances++;min=Math.min(min,x);max=Math.max(max,x);
}
console.log(JSON.stringify({experiment:"EXP-031",pages:pages.length,runes:pages.reduce((s,p)=>s+p.values.length,0),
 words:observed.words,encoding:"Gematria prime value modulo 29; sum each word's rune values modulo 29",
 statistic:"Pearson chi-square of the 29 word-sum residue counts against uniformity",
 observed_chi_square:observed.chi,observed_residue_counts:observed.counts,
 null:"Independently shuffle rune identities within each page, preserving its exact rune histogram and word-length slots; recompute word sums.",
 draws,null_mean_chi_square:total/draws,null_min:min,null_max:max,exceedances,
 add_one_upper_tail_p:(exceedances+1)/(draws+1),seed:"0x30030",
 caveat:"A negative result for this specific arithmetic transform does not rule out other Gematria encodings or keys; curated transcription and word segmentation are inherited from the source corpus."},null,2));
