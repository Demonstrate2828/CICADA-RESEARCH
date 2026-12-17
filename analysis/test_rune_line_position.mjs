#!/usr/bin/env node
// EXP-021: rune identity vs line position, using page-level line-break offsets.
import fs from "node:fs";
const path = process.argv[2] ?? "PAGES.json";
const B = Number(process.argv[3] ?? 5000);
const data = JSON.parse(fs.readFileSync(path, "utf8"));
const pages = data.pages.filter(p => p.status === "unsolved" && p.rune_indices?.length);
const strata = pages.map(p => {
  const r = p.rune_indices.slice(), n = r.length;
  const raw = p.segment_boundaries?.line_break_offsets;
  if (!Array.isArray(raw)) throw new Error(`missing line offsets on page ${p.page_index}`);
  // Dataset can repeat terminal offsets (including empty trailing line slots).
  // Keep unique interior cumulative endpoints; n is added exactly once below.
  const ends = [...new Set(raw)].filter(x => Number.isInteger(x) && x > 0 && x < n).sort((a,b)=>a-b);
  const position = Array(n).fill(1);
  let start = 0;
  for (const end of [...ends, n]) {
    if (end <= start) continue;
    position[start] = 0;       // first rune of line
    position[end - 1] = 2;     // last rune of line (overwrites first for singleton)
    start = end;
  }
  if (start !== n) throw new Error(`line partition does not cover page ${p.page_index}`);
  return { page: p.page_index, runes: r, position, lines: ends.length + 1 };
});
function mutualInformation(rows) {
  const n=rows.length, a=new Map(), b=new Map(), ab=new Map();
  for (const [x,y] of rows) {
    a.set(x,(a.get(x)??0)+1); b.set(y,(b.get(y)??0)+1);
    const k=x+","+y; ab.set(k,(ab.get(k)??0)+1);
  }
  let z=0;
  for (const [k,c] of ab) {
    const [x,y]=k.split(",").map(Number);
    z+=(c/n)*Math.log2((c*n)/(a.get(x)*b.get(y)));
  }
  return z;
}
const observedRows = strata.flatMap(p => p.runes.map((r,i)=>[r,p.position[i]]));
const observed = mutualInformation(observedRows);
let seed=0x00210021;
function random() {
  seed=(seed+0x6D2B79F5)|0; let t=seed;
  t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61);
  return ((t^(t>>>14))>>>0)/4294967296;
}
const nullValues=[];
for(let b=0;b<B;b++) {
  const rows=[];
  for(const p of strata) {
    const a=p.runes.slice();
    for(let i=a.length-1;i>0;i--) {
      const k=Math.floor(random()*(i+1)); [a[i],a[k]]=[a[k],a[i]];
    }
    for(let i=0;i<a.length;i++) rows.push([a[i],p.position[i]]);
  }
  nullValues.push(mutualInformation(rows));
}
const mean=nullValues.reduce((a,b)=>a+b,0)/B;
const sd=Math.sqrt(nullValues.reduce((a,b)=>a+(b-mean)**2,0)/(B-1));
const upper=nullValues.filter(x=>x>=observed).length;
const twoSided=nullValues.filter(x=>Math.abs(x-mean)>=Math.abs(observed-mean)).length;
const counts=[0,0,0];
for(const p of strata) for(let i=0;i<p.position.length;i++) counts[p.position[i]]++;
console.log(JSON.stringify({
  experiment:"EXP-021", pages:strata.length,
  runes:observedRows.length, lines:strata.reduce((s,p)=>s+p.lines,0),
  positionClasses:["line-initial","line-interior","line-final"],
  positionCounts:counts, observedMI_bits:observed,
  nullMean:mean, nullSD:sd, z:(observed-mean)/sd,
  upperExceedances:upper, twoSidedExceedances:twoSided,
  pUpperAddOne:(upper+1)/(B+1), pTwoSidedAddOne:(twoSided+1)/(B+1),
  draws:B, seed:"0x00210021"
},null,2));
