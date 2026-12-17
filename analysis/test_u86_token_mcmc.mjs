#!/usr/bin/env node
// EXP-016: MCMC over valid exact-histogram / exact-doublet token sequences.
// Usage: node analysis/test_u86_token_mcmc.mjs /path/to/krisyotam_runes.txt [proposals] [thin]
import fs from "node:fs";
const RUNES=[..."ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ"];
const MAP=new Map(RUNES.map((r,i)=>[r,i]));
const N=12956,K=86,LAGS=10;
const raw=fs.readFileSync(process.argv[2],"utf8");
const segments=raw.split("%").filter(s=>[...s].some(c=>MAP.has(c))).slice(0,55);
const source=segments.flatMap(s=>[...s].filter(c=>MAP.has(c)).map(c=>MAP.get(c)));
if(source.length!==N)throw Error(`expected ${N} runes, got ${source.length}`);
const hist=Array(RUNES.length).fill(0);for(const v of source)hist[v]++;
function getSites(a){const p=[];for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1])p.push(i);return p;}
const realSites=getSites(source);if(realSites.length!==K)throw Error(`expected ${K} doublets, got ${realSites.length}`);
const realGaps=realSites.slice(1).map((v,i)=>v-realSites[i]);
function acf(a,lag){const n=a.length-lag;let sx=0,sy=0;for(let i=0;i<n;i++){sx+=a[i];sy+=a[i+lag];}const mx=sx/n,my=sy/n;let c=0,vx=0,vy=0;for(let i=0;i<n;i++){const p=a[i]-mx,q=a[i+lag]-my;c+=p*q;vx+=p*p;vy+=q*q;}return c/Math.sqrt(vx*vy);}
function splitmix(seed0){let s=seed0>>>0;return {next(){s=(s+0x9e3779b9)>>>0;let z=s;z=Math.imul(z^(z>>>16),0x21f0aaad);z=Math.imul(z^(z>>>15),0x735a2d97);return (z^(z>>>15))>>>0;},int(n){const limit=Math.floor(4294967296/n)*n;let v;do{v=this.next();}while(v>=limit);return v%n;}};}

// Fix one pair-count vector; this makes the MCMC target explicit and conditional.
function choosePairCounts(seed){const rng=splitmix(seed),pc=Array(RUNES.length).fill(0);for(let k=0;k<K;k++){const cap=hist.map((c,i)=>Math.floor(c/2)-pc[i]);const total=cap.reduce((a,b)=>a+b,0);let q=rng.int(total);for(let i=0;i<cap.length;i++){q-=cap[i];if(q<0){pc[i]++;break;}}}return pc;}
const pairCounts=choosePairCounts(0x5eed0150);
const singles=hist.map((c,i)=>c-2*pairCounts[i]);
const tokenCounts=singles.map((c,i)=>c+pairCounts[i]);
function makeInitial(seed){
 const rng=splitmix(seed),remainingCounts=tokenCounts.slice(),labels=[];
 let previous=-1,remaining=N-K;
 while(remaining>0){
  let maximum=0,maxMultiplicity=0;
  for(const c of remainingCounts){if(c>maximum){maximum=c;maxMultiplicity=1;}else if(c===maximum)maxMultiplicity++;}
  const threshold=Math.ceil((remaining-1)/2),candidates=[];let total=0;
  for(let i=0;i<remainingCounts.length;i++){const c=remainingCounts[i];if(i!==previous&&c>0&&(maximum<=threshold||(maximum===threshold+1&&maxMultiplicity===1&&c===maximum))){candidates.push(i);total+=c;}}
  if(!total)throw Error("initial feasible-token sampler reached a dead end");
  let q=rng.int(total),chosen=-1;for(const i of candidates){q-=remainingCounts[i];if(q<0){chosen=i;break;}}
  remainingCounts[chosen]--;labels.push(chosen);previous=chosen;remaining--;
 }
 const flags=Array.from({length:RUNES.length},(_,i)=>{const a=Array(pairCounts[i]).fill(1).concat(Array(singles[i]).fill(0));for(let j=a.length-1;j>0;j--){const k=rng.int(j+1);[a[j],a[k]]=[a[k],a[j]];}return a;});
 const used=Array(RUNES.length).fill(0),pairs=[];for(const v of labels)pairs.push(flags[v][used[v]++]);
 return {labels,pairs};
}
function getGapACF(labels,pairs){let pos=0,starts=[];for(let i=0;i<labels.length;i++){if(pairs[i])starts.push(pos);pos+=1+pairs[i];}if(pos!==N||starts.length!==K)throw Error("state invariant failed");const gaps=starts.slice(1).map((v,i)=>v-starts[i]);return Array.from({length:LAGS},(_,i)=>acf(gaps,i+1));}
function runChain(seed,proposals,thin){
 const rng=splitmix(seed),state=makeInitial(seed^0xa5a5a5a5),labels=state.labels,pairs=state.pairs,Nt=labels.length;
 const originalLabels=labels.slice(),originalPairs=pairs.slice();
 function attempt(i,j){
  const affected=new Set([i-1,i,j-1,j]);
  [labels[i],labels[j]]=[labels[j],labels[i]];
  let valid=true;
  for(const k of affected)if(k>=0&&k<Nt-1&&labels[k]===labels[k+1]){valid=false;break;}
  if(!valid){[labels[i],labels[j]]=[labels[j],labels[i]];return false;}
  [pairs[i],pairs[j]]=[pairs[j],pairs[i]];
  return true;
 }
 const samples=[],changed=[];let accepted=0;
 for(let p=1;p<=proposals;p++){
  const i=rng.int(Nt);let j=rng.int(Nt-1);if(j>=i)j++;
  if(labels[i]!==labels[j]||pairs[i]!==pairs[j])if(attempt(i,j))accepted++;
  if(p%thin===0){samples.push(getGapACF(labels,pairs));let n=0;for(let k=0;k<Nt;k++)if(labels[k]!==originalLabels[k]||pairs[k]!==originalPairs[k])n++;changed.push(n/Nt);}
 }
 return {samples,accepted,changed};
}
const proposals=Number(process.argv[3]||5000000),thin=Number(process.argv[4]||25000);
if(!Number.isSafeInteger(proposals)||!Number.isSafeInteger(thin)||proposals<thin||thin<1||proposals%thin)throw Error("proposals must be a positive multiple of thin");
const observed=Array.from({length:LAGS},(_,i)=>acf(realGaps,i+1)),observedMax=Math.max(...observed.map(Math.abs));
const chain=runChain(0x15c1cada,proposals,thin),perLag=Array(LAGS).fill(0),maxStats=[];
for(const a of chain.samples){maxStats.push(Math.max(...a.map(Math.abs)));for(let i=0;i<LAGS;i++)if(Math.abs(a[i])>=Math.abs(observed[i]))perLag[i]++;}
maxStats.sort((a,b)=>a-b);const exceed=maxStats.filter(v=>v>=observedMax).length;
const lag1=chain.samples.map(a=>a[0]),mean=lag1.reduce((a,b)=>a+b,0)/lag1.length;
const acfSeriesLag1=acf(lag1,1);
console.log(JSON.stringify({
 runes:N,doubletSites:K,gaps:K-1,draws:chain.samples.length,proposals,accepted:chain.accepted,acceptanceRate:chain.accepted/proposals,
 fixedPairCounts:pairCounts,observedACF:observed,
 perLagAddOneP:perLag.map(v=>(v+1)/(chain.samples.length+1)),
 scanExceedances:exceed,scanAdjustedAddOneP:(exceed+1)/(chain.samples.length+1),
 nullLag1Mean:mean,nullLag1SD:Math.sqrt(lag1.reduce((a,b)=>a+b*b,0)/lag1.length-mean*mean),
 maxAbsACF95:maxStats[Math.floor(.95*maxStats.length)],
 chainSampleLag1ACF:acfSeriesLag1,
 changedFraction:{min:Math.min(...chain.changed),median:chain.changed.slice().sort((a,b)=>a-b)[Math.floor(chain.changed.length/2)],max:Math.max(...chain.changed)},
 nullModel:"uniform-target random-transposition Metropolis chain over token permutations with fixed per-rune pair counts; swaps accepted iff no adjacent equal token labels are created; pair/singleton flags move with token",
 caveats:["single connected component not proven","one fixed pair-count vector; inference conditional on it","finite chain and correlated MCMC samples","page boundaries and page-specific histograms not preserved"]
},null,2));
