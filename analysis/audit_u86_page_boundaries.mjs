#!/usr/bin/env node
// EXP-017: page-boundary audit for the U86 doublet-gap autocorrelation.
// Usage: node analysis/audit_u86_page_boundaries.mjs /path/to/krisyotam_runes.txt
import fs from "node:fs";
const RUNES=new Set([..."ᚠᚢᚦᚩᚱᚳᚷᚹᚻᚾᛁᛄᛇᛈᛉᛋᛏᛒᛖᛗᛚᛝᛟᛞᚪᚫᚣᛡᛠ"]);
const raw=fs.readFileSync(process.argv[2],"utf8");
const pages=raw.split("%").filter(s=>[...s].some(c=>RUNES.has(c))).slice(0,55)
 .map(s=>[...s].filter(c=>RUNES.has(c)));
const N=pages.reduce((a,p)=>a+p.length,0);
function corr(pairs){
 if(!pairs.length)return null;
 const x=pairs.map(p=>p[0]),y=pairs.map(p=>p[1]);
 const mx=x.reduce((a,b)=>a+b,0)/x.length,my=y.reduce((a,b)=>a+b,0)/y.length;
 let c=0,vx=0,vy=0;
 for(let i=0;i<x.length;i++){c+=(x[i]-mx)*(y[i]-my);vx+=(x[i]-mx)**2;vy+=(y[i]-my)**2;}
 return c/Math.sqrt(vx*vy);
}
const pageData=pages.map((runes,index)=>{
 const sites=[];for(let i=0;i<runes.length-1;i++)if(runes[i]===runes[i+1])sites.push(i);
 return {index,runeCount:runes.length,sites,gaps:sites.slice(1).map((v,i)=>v-sites[i])};
});
const allSites=[];let offset=0;
for(const p of pageData){for(const site of p.sites)allSites.push({page:p.index,pos:offset+site});offset+=p.runeCount;}
const globalGaps=allSites.slice(1).map((v,i)=>({gap:v.pos-allSites[i].pos,samePage:v.page===allSites[i].page}));
const globalPairs=globalGaps.slice(0,-1).map((v,i)=>[v.gap,globalGaps[i+1].gap]);
const withinPageACF=[];
for(let lag=1;lag<=10;lag++){
 const pairs=[];
 for(const p of pageData)for(let i=0;i+lag<p.gaps.length;i++)pairs.push([p.gaps[i],p.gaps[i+lag]]);
 withinPageACF.push({lag,n:pairs.length,r:corr(pairs)});
}
const out={
 corpusRunes:N,pageCount:pageData.length,doubletSites:allSites.length,gapCount:globalGaps.length,
 globalGapLag1Pairs:globalPairs.length,globalGapLag1R:corr(globalPairs),
 withinPageGaps:globalGaps.filter(x=>x.samePage).length,
 crossPageGaps:globalGaps.filter(x=>!x.samePage).length,
 withinPageACF,
 perPage:pageData.map(({index,runeCount,sites,gaps})=>({index,runeCount,doubletSites:sites.length,gaps:gaps.length}))
};
if(N!==12956||allSites.length!==86)throw Error("Corpus invariant failed");
console.log(JSON.stringify(out,null,2));
