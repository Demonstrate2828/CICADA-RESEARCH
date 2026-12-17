#!/usr/bin/env node
// Build a review manifest for every EA (rune index 28) at a line start.
// Usage: node analysis/build_ea_line_start_audit.mjs path/to/PAGES.json
import fs from "node:fs";
const input=process.argv[2] ?? "PAGES.json";
const data=JSON.parse(fs.readFileSync(input,"utf8"));
const visuallyChecked=new Set([5,7,10,11,17,18,19,24,26,27,28,30,31,34,37,38,40,41,42,43,44,47,48,52,53,54,55]);
const rows=[];
for(const p of data.pages.filter(p=>p.status==="unsolved"&&p.rune_indices?.length)){
  const n=p.rune_indices.length;
  const raw=p.segment_boundaries?.line_break_offsets;
  if(!Array.isArray(raw)) throw new Error(`Missing line offsets for LP2 page ${p.page_index}`);
  const ends=[...new Set(raw)].filter(x=>Number.isInteger(x)&&x>0&&x<n).sort((a,b)=>a-b);
  [0,...ends].forEach((offset,i)=>{
    if(p.rune_indices[offset]===28) rows.push({
      lp2_page:p.page_index,scan:p.page_index+17,line_number:i+1,
      rune_offset:offset,visual_status:visuallyChecked.has(p.page_index)?"visually_checked":"pending"
    });
  });
}
const header="lp2_page,scan,line_number,rune_offset,visual_status";
console.log([header,...rows.map(x=>[x.lp2_page,x.scan,x.line_number,x.rune_offset,x.visual_status].join(","))].join("\n"));
console.error(`Found ${rows.length} EA line starts; ${rows.filter(x=>x.visual_status==="visually_checked").length} marked visually checked.`);
