#!/usr/bin/env node
// EXP-029: scan-corrected modular structure in line-initial EA coordinates.
// Usage: node analysis/test_ea_modular_positions.mjs path/to/PAGES.json
import fs from "node:fs";
const data = JSON.parse(fs.readFileSync(process.argv[2] ?? "PAGES.json", "utf8"));
const pages = data.pages.filter(p => p.page_index <= 55 && p.rune_indices?.length).map(p => {
  const n = p.rune_indices.length;
  const starts = [0, ...new Set((p.segment_boundaries?.line_break_offsets ?? [])
    .filter(x => Number.isInteger(x) && x > 0 && x < n))].sort((a,b)=>a-b);
  return { page: p.page_index, n, k: p.rune_indices.filter(x => x === 28).length, starts,
    ea: p.rune_indices.map((x,i)=>x===28?i:-1).filter(i=>i>=0) };
});
const specs = [];
for (const key of ["page", "line", "offset"]) for (let m=2; m<=29; m++) specs.push({key,m});
function maxScore(hits) {
  let best = -Infinity, bestSpec = null;
  for (const s of specs) {
    const counts = Array(s.m).fill(0);
    for (const h of hits) counts[h[s.key] % s.m]++;
    const score = Math.max(...counts) - hits.length / s.m;
    if (score > best) { best = score; bestSpec = s; }
  }
  return {best,bestSpec};
}
function getHits(chosenByPage) {
  const hits=[];
  for(let pi=0;pi<pages.length;pi++){
    const p=pages[pi], chosen=chosenByPage[pi];
    for(let li=0;li<p.starts.length;li++) if(chosen.has(p.starts[li]))
      hits.push({page:p.page,line:li+1,offset:p.starts[li]});
  }
  return hits;
}
const observedChosen = pages.map(p=>new Set(p.ea));
const observedHits = getHits(observedChosen);
const observed = maxScore(observedHits);
let seed=0x290029;
function randomUint32(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
function randInt(n){return Math.floor(randomUint32()/4294967296*n);}
const draws=50000;
let exceedances=0,sum=0;
for(let b=0;b<draws;b++){
  const chosen=pages.map(p=>{
    const set=new Set();
    for(let j=p.n-p.k;j<p.n;j++){const t=randInt(j+1);set.add(set.has(t)?j:t);}
    return set;
  });
  const value=maxScore(getHits(chosen)).best;
  sum+=value;if(value>=observed.best)exceedances++;
}
const top=specs.map(s=>{
  const counts=Array(s.m).fill(0);
  for(const h of observedHits)counts[h[s.key]%s.m]++;
  return {...s,counts,score:Math.max(...counts)-observedHits.length/s.m};
}).sort((a,b)=>b.score-a.score).slice(0,10);
console.log(JSON.stringify({experiment:"EXP-029",line_initial_EA:observedHits.length,
  search:"page_index, 1-based line number, and within-page rune offset modulo every m=2..29 (84 scanned features)",
  observed_max:observed,null_max_mean:sum/draws,draws,exceedances,
  add_one_scan_adjusted_p:(exceedances+1)/(draws+1),top_observed_features:top,
  null:"For every page, preserve its exact EA count and fixed line-start positions; uniformly relocate EA positions over all rune positions. Recompute the maximum modular concentration across all 84 features.",
  seed:"0x290029",caveat:"Exploratory scan-corrected test. It is not evidence for a cipher; this null tests within-page exchangeability of EA positions."},null,2));
