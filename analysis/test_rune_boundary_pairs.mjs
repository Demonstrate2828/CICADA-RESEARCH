#!/usr/bin/env node
// EXP-020: adjacent rune-pair identity vs word-boundary status.
import fs from "node:fs";
const path = process.argv[2] ?? "PAGES.json";
const B = Number(process.argv[3] ?? 5000);
const data = JSON.parse(fs.readFileSync(path, "utf8"));
const pages = data.pages.filter(p => p.status === "unsolved" && p.rune_indices?.length);
const strata = pages.map(p => {
  const r = p.rune_indices.slice(), lengths = p.segment_boundaries?.word_lengths;
  if (!Array.isArray(lengths) || lengths.reduce((a,b)=>a+b,0) !== r.length) throw new Error(`word-length mismatch on page ${p.page_index}`);
  const boundary = Array(r.length - 1).fill(0);
  let offset = 0;
  for (const len of lengths) { offset += len; if (offset < r.length) boundary[offset - 1] = 1; }
  return { page: p.page_index, runes: r, boundary };
});
function mutualInformation(rows) {
  const n=rows.length, a=new Map(), b=new Map(), ab=new Map();
  for (const [x,y] of rows) { a.set(x,(a.get(x)??0)+1); b.set(y,(b.get(y)??0)+1); const k=x+","+y; ab.set(k,(ab.get(k)??0)+1); }
  let z=0; for (const [k,c] of ab) { const [x,y]=k.split(",").map(Number); z+=(c/n)*Math.log2((c*n)/(a.get(x)*b.get(y))); }
  return z;
}
const observedRows = strata.flatMap(p => p.runes.slice(0,-1).map((a,i)=>[a*29+p.runes[i+1],p.boundary[i]]));
const observed = mutualInformation(observedRows);
let seed=0x00200020;
function random(){seed=(seed+0x6D2B79F5)|0;let t=seed;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;}
const nullValues=[];
for(let b=0;b<B;b++){
  const rows=[];
  for(const p of strata){
    const a=p.runes.slice();
    for(let i=a.length-1;i>0;i--){const k=Math.floor(random()*(i+1));[a[i],a[k]]=[a[k],a[i]];}
    for(let i=0;i<a.length-1;i++)rows.push([a[i]*29+a[i+1],p.boundary[i]]);
  }
  nullValues.push(mutualInformation(rows));
}
const mean=nullValues.reduce((a,b)=>a+b,0)/B;
const sd=Math.sqrt(nullValues.reduce((a,b)=>a+(b-mean)**2,0)/(B-1));
const upper=nullValues.filter(x=>x>=observed).length;
const twoSided=nullValues.filter(x=>Math.abs(x-mean)>=Math.abs(observed-mean)).length;
const boundaryPairs=strata.reduce((s,p)=>s+p.boundary.reduce((a,b)=>a+b,0),0);
console.log(JSON.stringify({
  experiment:"EXP-020",pages:strata.length,adjacentPairs:observedRows.length,
  wordBoundaryPairs:boundaryPairs,withinWordPairs:observedRows.length-boundaryPairs,
  statistic:"MI(adjacent ordered rune-pair identity; boundary flag)",
  observedMI_bits:observed,nullMean:mean,nullSD:sd,z:(observed-mean)/sd,
  pUpperAddOne:(upper+1)/(B+1),pTwoSidedAddOne:(twoSided+1)/(B+1),
  draws:B,seed:"0x00200020"
},null,2));
