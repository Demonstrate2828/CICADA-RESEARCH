#!/usr/bin/env node
// EXP-022: identify rune-specific line-edge enrichment with max-|Z| correction.
import fs from "node:fs";
const path = process.argv[2] ?? "PAGES.json";
const N = Number(process.argv[3] ?? 12000);
const M = Number(process.argv[4] ?? 12000);
const data = JSON.parse(fs.readFileSync(path, "utf8"));
const pages = data.pages.filter(p => p.status === "unsolved" && p.rune_indices?.length);
const strata = pages.map(p => {
  const r = p.rune_indices.slice(), n = r.length;
  const raw = p.segment_boundaries?.line_break_offsets;
  if (!Array.isArray(raw)) throw new Error(`missing line offsets on page ${p.page_index}`);
  const ends = [...new Set(raw)].filter(x => Number.isInteger(x) && x > 0 && x < n).sort((a,b)=>a-b);
  const first = [0], last = [];
  for (const end of ends) { last.push(end-1); first.push(end); }
  last.push(n-1);
  return {page:p.page_index,r,first,last};
});
let seed=0x21212121;
function random() {
  seed=(seed+0x6D2B79F5)|0; let t=seed;
  t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61);
  return ((t^(t>>>14))>>>0)/4294967296;
}
function draw() {
  const z=Array.from({length:29},()=>[0,0]);
  for(const p of strata) {
    const a=p.r.slice();
    for(let i=a.length-1;i>0;i--) {
      const k=Math.floor(random()*(i+1)); [a[i],a[k]]=[a[k],a[i]];
    }
    for(const i of p.first) z[a[i]][0]++;
    for(const i of p.last) z[a[i]][1]++;
  }
  return z;
}
const observed=Array.from({length:29},()=>[0,0]);
for(const p of strata) {
  for(const i of p.first) observed[p.r[i]][0]++;
  for(const i of p.last) observed[p.r[i]][1]++;
}
const sum=Array.from({length:29},()=>[0,0]),sq=Array.from({length:29},()=>[0,0]);
for(let b=0;b<N;b++) {
  const x=draw();
  for(let r=0;r<29;r++) for(let q=0;q<2;q++){sum[r][q]+=x[r][q];sq[r][q]+=x[r][q]**2;}
}
const mean=sum.map(a=>a.map(v=>v/N));
const sd=sq.map((a,r)=>a.map((v,q)=>Math.sqrt((v-sum[r][q]**2/N)/(N-1))));
const zobs=observed.map((a,r)=>a.map((v,q)=>(v-mean[r][q])/sd[r][q]));
const maxObs=Math.max(...zobs.flat().map(Math.abs));
let exceed=0;
for(let b=0;b<M;b++) {
  const x=draw(); let mx=0;
  for(let r=0;r<29;r++) for(let q=0;q<2;q++) mx=Math.max(mx,Math.abs((x[r][q]-mean[r][q])/sd[r][q]));
  if(mx>=maxObs) exceed++;
}
const mapping=data.gematria_primus;
const lookup=new Map(mapping.map(x=>[x.index,x]));
const table=observed.map((v,r)=>({
  runeIndex:r,rune:lookup.get(r)?.rune??null,transliteration:lookup.get(r)?.transliteration??null,
  first:v[0],expectedFirst:+mean[r][0].toFixed(4),zFirst:+zobs[r][0].toFixed(4),
  last:v[1],expectedLast:+mean[r][1].toFixed(4),zLast:+zobs[r][1].toFixed(4)
}));
const page28=[];
for(const p of strata) {
  const total=p.r.filter(x=>x===28).length, first=p.first.filter(i=>p.r[i]===28).length;
  page28.push({page:p.page,observedFirst:first,expectedFirst:+(total*p.first.length/p.r.length).toFixed(4),runeCount:total});
}
console.log(JSON.stringify({
  experiment:"EXP-022",pages:strata.length,lines:strata.reduce((s,p)=>s+p.first.length,0),
  runeCount:observed.flat().reduce((a,b)=>a+b,0)/2,
  testedEndpoints:58,observedMaxAbsZ:maxObs,maxTExceedances:exceed,
  maxTAdjustedP:(exceed+1)/(M+1),momentDraws:N,maxTDraws:M,
  topInitial:table.slice().sort((a,b)=>b.zFirst-a.zFirst).slice(0,8),
  topFinal:table.slice().sort((a,b)=>b.zLast-a.zLast).slice(0,8),
  pageEAInitialExcess:page28.map(x=>({...x,excess:+(x.observedFirst-x.expectedFirst).toFixed(4)}))
    .sort((a,b)=>b.excess-a.excess).slice(0,10)
},null,2));
