#!/usr/bin/env node
// EXP-018: page-stratified U86 null preserving each page histogram and doublet count.
// Usage: node analysis/test_u86_page_stratified_null.mjs /path/to/krisyotam_runes.txt [draws]
import fs from "node:fs";
const RUNES=[..."ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ"];
const MAP=new Map(RUNES.map((r,i)=>[r,i]));
const raw=fs.readFileSync(process.argv[2],"utf8");
const pages=raw.split("%").filter(s=>[...s].some(c=>MAP.has(c))).slice(0,55)
 .map(s=>[...s].filter(c=>MAP.has(c)).map(c=>MAP.get(c)));
const pdata=pages.map(a=>{
 const h=Array(29).fill(0);for(const x of a)h[x]++;
 const sites=[];for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1])sites.push(i);
 return {h,d:sites.length,n:a.length,obsG:sites.slice(1).map((v,i)=>v-sites[i])};
});
function splitmix(seed0){let s=seed0>>>0;return {
 next(){s=(s+0x9e3779b9)>>>0;let z=s;z=Math.imul(z^(z>>>16),0x21f0aaad);z=Math.imul(z^(z>>>15),0x735a2d97);return (z^(z>>>15))>>>0;},
 int(n){const lim=Math.floor(4294967296/n)*n;let v;do{v=this.next();}while(v>=lim);return v%n;}
};}
function pearson(pairs){
 const n=pairs.length;if(!n)return null;let sx=0,sy=0;
 for(const [x,y] of pairs){sx+=x;sy+=y;}
 const mx=sx/n,my=sy/n;let c=0,vx=0,vy=0;
 for(const [x,y] of pairs){c+=(x-mx)*(y-my);vx+=(x-mx)**2;vy+=(y-my)**2;}
 return c/Math.sqrt(vx*vy);
}
function makePage(p,r){
 const pc=Array(29).fill(0);
 for(let k=0;k<p.d;k++){
  const cap=p.h.map((x,i)=>Math.floor(x/2)-pc[i]),total=cap.reduce((a,b)=>a+b,0);
  if(total<=0)throw Error("no pair capacity");
  let q=r.int(total);for(let i=0;i<29;i++){q-=cap[i];if(q<0){pc[i]++;break;}}
 }
 const tc=p.h.map((x,i)=>x-pc[i]);let rem=p.n-p.d,labels=[],prev=-1;
 while(rem){
  const mx=Math.max(...tc),nmx=tc.filter(x=>x===mx).length,threshold=Math.ceil((rem-1)/2),cand=[];let total=0;
  for(let i=0;i<29;i++){const c=tc[i];if(i!==prev&&c>0&&(mx<=threshold||(mx===threshold+1&&nmx===1&&c===mx))){cand.push(i);total+=c;}}
  if(!total)throw Error("feasible-token sampler reached a dead end");
  let q=r.int(total),v=-1;for(const i of cand){q-=tc[i];if(q<0){v=i;break;}}
  tc[v]--;labels.push(v);prev=v;rem--;
 }
 const flags=Array.from({length:29},(_,i)=>Array(pc[i]).fill(1).concat(Array(p.h[i]-2*pc[i]).fill(0)));
 for(const a of flags)for(let j=a.length-1;j>0;j--){const k=r.int(j+1);[a[j],a[k]]=[a[k],a[j]];}
 const used=Array(29).fill(0),starts=[];let pos=0;
 for(const v of labels){const flag=flags[v][used[v]++];if(flag)starts.push(pos);pos+=1+flag;}
 if(pos!==p.n||starts.length!==p.d)throw Error("page invariant failed");
 return starts.slice(1).map((v,i)=>v-starts[i]);
}
const observedPairs=[];
for(const p of pdata)for(let i=0;i+1<p.obsG.length;i++)observedPairs.push([p.obsG[i],p.obsG[i+1]]);
const observed=pearson(observedPairs),draws=Number(process.argv[3]||5000);
if(pages.length!==55||pages.reduce((s,p)=>s+p.length,0)!==12956||pdata.reduce((s,p)=>s+p.d,0)!==86)throw Error("corpus invariant failed");
if(!Number.isSafeInteger(draws)||draws<1)throw Error("draws must be a positive integer");
const stats=[];
for(let z=0;z<draws;z++){
 const rng=splitmix(0x17170000+z),pairs=[];
 for(const p of pdata){const g=makePage(p,rng);for(let i=0;i+1<g.length;i++)pairs.push([g[i],g[i+1]]);}
 if(pairs.length!==observedPairs.length)throw Error("pooled pair count mismatch");
 stats.push(pearson(pairs));
}
const lower=stats.filter(x=>x<=observed).length,abs=stats.filter(x=>Math.abs(x)>=Math.abs(observed)).length;
const mean=stats.reduce((a,b)=>a+b,0)/draws,sd=Math.sqrt(stats.reduce((s,x)=>s+x*x,0)/draws-mean*mean),sorted=stats.slice().sort((a,b)=>a-b);
console.log(JSON.stringify({
 pages:pages.length,runes:pages.reduce((s,p)=>s+p.length,0),doublets:pdata.reduce((s,p)=>s+p.d,0),
 withinPageGapPairs:observedPairs.length,observedWithinPageR:observed,draws,nullMean:mean,nullSD:sd,
 empiricalLowerTailP:(lower+1)/(draws+1),empiricalTwoSidedAbsP:(abs+1)/(draws+1),
 nullQuantiles:{q025:sorted[Math.floor(.025*draws)],q05:sorted[Math.floor(.05*draws)],q95:sorted[Math.floor(.95*draws)],q975:sorted[Math.floor(.975*draws)]},
 sampler:"page-stratified direct token construction; preserves each page rune histogram and exact doublet count; capacity-weighted pair-count selection and randomized feasible greedy token arrangement",
 caveats:["sampler is not proven uniform over valid page sequences","pair-count allocations are randomized, not conditioned on the observed per-rune pair counts","only 21 pooled within-page lag-1 pairs; low statistical power","does not test a decryption or identify a key"]
},null,2));
