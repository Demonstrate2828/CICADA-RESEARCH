#!/usr/bin/env node
// EXP-015: alternative U86 null without Round 44 local-swap repair.
// Usage: node analysis/test_u86_direct_token_null.mjs /path/to/krisyotam_runes.txt [draws]
import fs from "node:fs";
const RUNES=[..."ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ"];
const MAP=new Map(RUNES.map((r,i)=>[r,i]));
const N=12956,K=86,LAGS=10;
const raw=fs.readFileSync(process.argv[2],"utf8");
const segments=raw.split("%").filter(s=>[...s].some(c=>MAP.has(c))).slice(0,55);
const source=segments.flatMap(s=>[...s].filter(c=>MAP.has(c)).map(c=>MAP.get(c)));
if(source.length!==N)throw Error(`expected ${N} runes, got ${source.length}`);
const hist=Array(RUNES.length).fill(0);for(const v of source)hist[v]++;
function sites(a){const p=[];for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1])p.push(i);return p;}
const realSites=sites(source);if(realSites.length!==K)throw Error(`expected ${K} doublets, got ${realSites.length}`);
const realGaps=realSites.slice(1).map((v,i)=>v-realSites[i]);
function acf(a,lag){const n=a.length-lag,L=a.slice(0,n),R=a.slice(lag),ml=L.reduce((s,v)=>s+v,0)/n,mr=R.reduce((s,v)=>s+v,0)/n;let q=0,u=0,v=0;for(let i=0;i<n;i++){const p=L[i]-ml,z=R[i]-mr;q+=p*z;u+=p*p;v+=z*z;}return q/Math.sqrt(u*v);}
function splitmix(seed){let s=seed>>>0;return {next(){s=(s+0x9e3779b9)>>>0;let z=s;z=Math.imul(z^(z>>>16),0x21f0aaad);z=Math.imul(z^(z>>>15),0x735a2d97);return (z^(z>>>15))>>>0;},int(n){const limit=Math.floor(4294967296/n)*n;let v;do{v=this.next();}while(v>=limit);return v%n;}};}

// Draw the number of doublet tokens for each rune, constrained by available pairs.
function directTokenNull(seed){
 const rng=splitmix(seed),pairCounts=Array(RUNES.length).fill(0);
 for(let k=0;k<K;k++){
  const capacity=hist.map((c,i)=>Math.floor(c/2)-pairCounts[i]);
  const total=capacity.reduce((a,b)=>a+b,0);let q=rng.int(total);
  for(let i=0;i<capacity.length;i++){q-=capacity[i];if(q<0){pairCounts[i]++;break;}}
 }
 const singles=hist.map((c,i)=>c-2*pairCounts[i]);
 const tokenCounts=singles.map((c,i)=>c+pairCounts[i]);
 const remainingCounts=tokenCounts.slice(),tokens=[];let previous=-1,remaining=N-K;
 // Randomized greedy arrangement with a feasibility guard: after choosing a token,
 // no symbol may occupy more than ceil(remaining_slots/2) remaining positions.
 while(remaining>0){
  let maximum=0,maxMultiplicity=0;
  for(const c of remainingCounts){if(c>maximum){maximum=c;maxMultiplicity=1;}else if(c===maximum)maxMultiplicity++;}
  const threshold=Math.ceil((remaining-1)/2),candidates=[];let total=0;
  for(let i=0;i<remainingCounts.length;i++){
   const c=remainingCounts[i];
   if(i!==previous&&c>0&&(maximum<=threshold||(maximum===threshold+1&&maxMultiplicity===1&&c===maximum))){candidates.push(i);total+=c;}
  }
  if(total===0)throw Error("feasible-token construction reached a dead end");
  let q=rng.int(total),chosen=-1;
  for(const i of candidates){q-=remainingCounts[i];if(q<0){chosen=i;break;}}
  remainingCounts[chosen]--;tokens.push(chosen);previous=chosen;remaining--;
 }
 // Assign exactly pairCounts[i] of each symbol's tokens as length-two blocks.
 const flags=Array.from({length:RUNES.length},(_,i)=>{
  const a=Array(pairCounts[i]).fill(true).concat(Array(singles[i]).fill(false));
  for(let j=a.length-1;j>0;j--){const k=rng.int(j+1);[a[j],a[k]]=[a[k],a[j]];}
  return a;
 });
 const used=Array(RUNES.length).fill(0),positions=[];let pos=0;
 for(const v of tokens){const isPair=flags[v][used[v]++];if(isPair)positions.push(pos);pos+=isPair?2:1;}
 if(pos!==N||positions.length!==K)throw Error("construction invariant failed");
 return positions.slice(1).map((v,i)=>v-positions[i]);
}
const draws=Number(process.argv[3]||300);
const observed=Array.from({length:LAGS},(_,i)=>acf(realGaps,i+1));
const observedMax=Math.max(...observed.map(Math.abs));
const perLag=Array(LAGS).fill(0);let scanExceed=0,lag1Sum=0,lag1Sq=0;const maxStats=[];
for(let d=0;d<draws;d++){
 const g=directTokenNull(0x5eed0000+d);
 const values=Array.from({length:LAGS},(_,i)=>acf(g,i+1));
 const m=Math.max(...values.map(Math.abs));maxStats.push(m);
 lag1Sum+=values[0];lag1Sq+=values[0]*values[0];
 for(let i=0;i<LAGS;i++)if(Math.abs(values[i])>=Math.abs(observed[i]))perLag[i]++;
 if(m>=observedMax)scanExceed++;
}
maxStats.sort((a,b)=>a-b);
const add=n=>(n+1)/(draws+1);
console.log(JSON.stringify({
 runes:source.length,doubletSites:realSites.length,gaps:realGaps.length,draws,
 observedACF:observed,
 nullLag1Mean:lag1Sum/draws,
 nullLag1SD:Math.sqrt(lag1Sq/draws-(lag1Sum/draws)**2),
 perLagAddOneP:perLag.map(add),
 scanAdjustedAddOneP:add(scanExceed),
 scanExceedances:scanExceed,
 maxAbsACFMedian:maxStats[Math.floor(.5*draws)],
 maxAbsACF95:maxStats[Math.floor(.95*draws)],
 nullModel:"exact rune histogram; exactly 86 non-overlapping doublet tokens; randomized feasible token order; no Round 44 local-swap repair",
 rng:"SplitMix32 with rejection-based bounded integers"
},null,2));
