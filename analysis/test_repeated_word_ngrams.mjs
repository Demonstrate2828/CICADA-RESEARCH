#!/usr/bin/env node
// EXP-033: repeated within-word n-grams, lengths 3..10.
// Usage: node analysis/test_repeated_word_ngrams.mjs path/to/PAGES.json
import fs from "node:fs";
const data=JSON.parse(fs.readFileSync(process.argv[2]??"PAGES.json","utf8"));
const pages=data.pages.filter(p=>p.page_index<=55&&p.rune_indices?.length).map(p=>({indices:p.rune_indices,lengths:p.segment_boundaries.word_lengths}));
for(const p of pages)if(p.lengths.reduce((a,b)=>a+b,0)!==p.indices.length)throw Error("word-length coverage mismatch");
const lengths=[3,4,5,6,7,8,9,10];
function collisions(input){
 const result=Array(lengths.length).fill(0);
 for(const p of input){let at=0;for(const wordLength of p.lengths){
  for(let q=0;q<lengths.length;q++){
   const k=lengths[q];if(wordLength<k)continue;
   const base=29**(k-1);let code=0;
   for(let j=0;j<k;j++)code=code*29+p.indices[at+j];
   const seen=new Map([[code,1]]);
   for(let j=k;j<wordLength;j++){
    code=(code%base)*29+p.indices[at+j];
    const count=seen.get(code)||0;result[q]+=count;seen.set(code,count+1);
   }
  }at+=wordLength;
 }}
 return result;
}
const observed=collisions(pages);
let seed=0x330033;function randomUint32(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
const draws=5000,samples=[];
for(let b=0;b<draws;b++){
 const shuffled=pages.map(p=>{const a=p.indices.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(randomUint32()/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]];}return {indices:a,lengths:p.lengths};});
 samples.push(collisions(shuffled));
}
const means=lengths.map((_,q)=>samples.reduce((s,x)=>s+x[q],0)/draws);
const sds=lengths.map((_,q)=>Math.sqrt(samples.reduce((s,x)=>s+(x[q]-means[q])**2,0)/(draws-1)));
const active=lengths.map((_,q)=>q).filter(q=>sds[q]>0);
const z=active.map(q=>(observed[q]-means[q])/sds[q]),observedMax=Math.max(...z);
let exceedances=0;for(const x of samples){let mx=-Infinity;for(const q of active)mx=Math.max(mx,(x[q]-means[q])/sds[q]);if(mx>=observedMax)exceedances++;}
console.log(JSON.stringify({experiment:"EXP-033",pages:pages.length,runes:pages.reduce((s,p)=>s+p.indices.length,0),words:pages.reduce((s,p)=>s+p.lengths.length,0),
 within_word_repeat_collision_pairs_by_length:Object.fromEntries(lengths.map((k,q)=>[k,observed[q]])),
 null_mean:Object.fromEntries(lengths.map((k,q)=>[k,means[q]])),null_sd:Object.fromEntries(lengths.map((k,q)=>[k,sds[q]])),
 variable_lengths:active.map(q=>lengths[q]),z_scores_for_variable_lengths:z,scan_max_z:observedMax,
 draws,scan_exceedances:exceedances,scan_adjusted_add_one_p:(exceedances+1)/(draws+1),
 null:"Independently shuffle rune identities within each page, preserving its exact rune histogram and word-length slots; count repeated n-gram collision pairs separately inside each word.",
 seed:"0x330033",caveat:"Lengths with zero variance under both observed and null data are uninformative in this corpus/sample; this test does not include n-grams crossing word boundaries or all cross-page sequence models."},null,2));
