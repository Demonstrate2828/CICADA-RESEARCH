#!/usr/bin/env node
// EXP-014 independent RNG/implementation cross-check for U86 gap autocorrelation.
// Usage: node analysis/verify_u86_splitmix.mjs /path/to/krisyotam_runes.txt [draws]
import fs from "node:fs";
const RUNES=[..."ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ"];
const MAP=new Map(RUNES.map((r,i)=>[r,i]));
const N=12956,TARGET=86,LAGS=10;
const raw=fs.readFileSync(process.argv[2],"utf8");
const segs=raw.split("%").filter(s=>[...s].some(c=>MAP.has(c))).slice(0,55);
const x=segs.flatMap(s=>[...s].filter(c=>MAP.has(c)).map(c=>MAP.get(c)));
if(x.length!==N)throw Error(`expected ${N} runes, got ${x.length}`);
function sites(a){const p=[];for(let i=0;i<a.length-1;i++)if(a[i]===a[i+1])p.push(i);return p;}
const observedSites=sites(x);
if(observedSites.length!==TARGET)throw Error(`expected ${TARGET} doublets, got ${observedSites.length}`);
const observedGaps=observedSites.slice(1).map((v,i)=>v-observedSites[i]);
function acf(a,lag){const n=a.length-lag,L=a.slice(0,n),R=a.slice(lag),ml=L.reduce((s,v)=>s+v,0)/n,mr=R.reduce((s,v)=>s+v,0)/n;let q=0,u=0,v=0;for(let i=0;i<n;i++){const p=L[i]-ml,z=R[i]-mr;q+=p*z;u+=p*p;v+=z*z;}return q/Math.sqrt(u*v);}
function splitmix(seed){let s=seed>>>0;return {next(){s=(s+0x9e3779b9)>>>0;let z=s;z=Math.imul(z^(z>>>16),0x21f0aaad);z=Math.imul(z^(z>>>15),0x735a2d97);return (z^(z>>>15))>>>0;},int(n){const limit=Math.floor(4294967296/n)*n;let v;do{v=this.next();}while(v>=limit);return v%n;}};}
function surrogate(seed){const rng=splitmix(seed);for(;;){const y=x.slice();for(let i=y.length-1;i>0;i--){const j=rng.int(i+1);[y[i],y[j]]=[y[j],y[i]];}
 let bad=[];for(let i=0;i<y.length-1;i++)if(y[i]===y[i+1])bad.push(i);
 let passes=0;while(bad.length>TARGET&&passes<200000){passes++;const i=bad[rng.int(bad.length)];let j;for(let q=0;q<60;q++){j=2+rng.int(y.length-4);if(Math.abs(j-i)<3)continue;const a=y[i+1],b=y[j],right=i+2<y.length?y[i+2]:null;if(b!==y[i]&&b!==right&&a!==y[j-1]&&a!==y[j+1]&&a!==b){y[i+1]=b;y[j]=a;break;}}
 const lo=Math.max(0,Math.min(i,j)-2),hi=Math.min(y.length-1,Math.max(i,j)+2);
 bad=bad.filter(k=>!(lo<=k&&k<=hi)&&y[k]===y[k+1]);for(let k=lo;k<hi;k++)if(y[k]===y[k+1])bad.push(k);bad=[...new Set(bad)].sort((a,b)=>a-b);}
 const p=sites(y);if(p.length===TARGET)return p.slice(1).map((v,i)=>v-p[i]);}}
const draws=Number(process.argv[3]||1000),obs=Array.from({length:LAGS},(_,i)=>acf(observedGaps,i+1)),obsMax=Math.max(...obs.map(Math.abs));
const per=Array(LAGS).fill(0);let scan=0,sum=0,sum2=0;const maxStats=[];
for(let d=0;d<draws;d++){const g=surrogate(0x12345678+d),c=Array.from({length:LAGS},(_,i)=>acf(g,i+1)),m=Math.max(...c.map(Math.abs));sum+=c[0];sum2+=c[0]*c[0];maxStats.push(m);for(let i=0;i<LAGS;i++)if(Math.abs(c[i])>=Math.abs(obs[i]))per[i]++;if(m>=obsMax)scan++;}
maxStats.sort((a,b)=>a-b);const p=n=>(n+1)/(draws+1);
console.log(JSON.stringify({runes:x.length,doublets:observedSites.length,gaps:observedGaps.length,draws,observedACF:obs,lag1NullMean:sum/draws,lag1NullSD:Math.sqrt(sum2/draws-(sum/draws)**2),perLagAddOneP:per.map(p),scanAdjustedAddOneP:p(scan),maxAbsACF95:maxStats[Math.floor(.95*draws)],rng:"SplitMix32 with rejection-based unbiased bounded integers",repair:"Round 44 B3 site_matched_shuffle structure"},null,2));
