#!/usr/bin/env node
// EXP-030: scan-corrected modular scan of absolute EA positions against Gematria Primus moduli.
// Usage: node analysis/test_ea_gematria_moduli.mjs path/to/PAGES.json
import fs from "node:fs";
const data=JSON.parse(fs.readFileSync(process.argv[2]??"PAGES.json","utf8"));
const pages=data.pages.filter(p=>p.page_index<=55&&p.rune_indices?.length);
let base=0;
const rows=pages.map(p=>{
 const n=p.rune_indices.length,k=p.rune_indices.filter(x=>x===28).length;
 const observed=p.rune_indices.map((x,i)=>x===28?i:-1).filter(i=>i>=0);
 const row={n,k,base,observed};base+=n;return row;
});
const moduli=[...new Set([29,...data.gematria_primus.map(x=>x.prime)])];
function score(positions){
 let best=-Infinity,spec=null;
 for(const m of moduli){
  const counts=Array(m).fill(0);
  for(const p of positions)counts[p%m]++;
  for(let residue=0;residue<m;residue++){
   const value=counts[residue]-positions.length/m;
   if(value>best){best=value;spec={modulus:m,residue,count:counts[residue],excess:value};}
  }
 }
 return {best,spec};
}
function flatten(chosen){const out=[];for(let i=0;i<rows.length;i++)for(const x of chosen[i])out.push(rows[i].base+x);return out;}
const observed=score(flatten(rows.map(x=>x.observed)));
let seed=0x29109;
function randomUint32(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
function randInt(n){return Math.floor(randomUint32()/4294967296*n);}
const draws=20000;let exceedances=0,sum=0;
for(let b=0;b<draws;b++){
 const chosen=rows.map(p=>{
  const set=new Set();
  for(let j=p.n-p.k;j<p.n;j++){const t=randInt(j+1);set.add(set.has(t)?j:t);}
  return set;
 });
 const value=score(flatten(chosen)).best;sum+=value;if(value>=observed.best)exceedances++;
}
console.log(JSON.stringify({experiment:"EXP-030",runes:base,EA_occurrences:rows.reduce((s,p)=>s+p.k,0),
 search:"absolute concatenated rune position modulo 29 and each of the 28 Gematria Primus prime values; scan all residues",
 feature_count:moduli.reduce((s,m)=>s+m,0),observed_max:observed,
 null_mean_max:sum/draws,draws,exceedances,scan_adjusted_add_one_p:(exceedances+1)/(draws+1),
 null:"Preserve each page's exact EA count; uniformly relocate EA positions among rune positions independently within each page.",
 seed:"0x29109",caveat:"Exploratory scan; modular positional coincidences do not establish a key. Curated transcription and page boundaries remain limitations."},null,2));
