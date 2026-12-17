#!/usr/bin/env node
// EXP-027: exploratory held-out page split for EA line-start enrichment.
// Usage: node analysis/test_ea_line_start_holdout.mjs path/to/PAGES.json
import fs from "node:fs";
const file = process.argv[2] ?? "PAGES.json";
const data = JSON.parse(fs.readFileSync(file, "utf8"));
const pages = data.pages.filter(p => p.page_index <= 55 && p.rune_indices?.length);
const eaIndex = 28;
const seed0 = 0x270027;
const B = 50000;
function lineStarts(p) {
  const n = p.rune_indices.length;
  return [0, ...new Set((p.segment_boundaries?.line_break_offsets ?? [])
    .filter(x => Number.isInteger(x) && x > 0 && x < n))];
}
function summarize(group) {
  let observed = 0, expected = 0, lineStartsN = 0, runes = 0, eaTotal = 0;
  const rows = group.map(p => {
    const starts = lineStarts(p), n = p.rune_indices.length;
    const k = p.rune_indices.filter(x => x === eaIndex).length;
    observed += starts.filter(i => p.rune_indices[i] === eaIndex).length;
    expected += k * starts.length / n;
    lineStartsN += starts.length; runes += n; eaTotal += k;
    return { n, k, starts };
  });
  return { observed, expected, lineStarts: lineStartsN, runes, eaTotal, rows };
}
let seed = seed0 >>> 0;
function randomUint32() {
  seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
  return seed >>> 0;
}
function randInt(m) { return Math.floor(randomUint32() / 4294967296 * m); }
function simulate(rows) {
  let count = 0;
  for (const p of rows) {
    // Floyd's algorithm: sample k rune positions without replacement.
    const chosen = new Set();
    for (let j = p.n - p.k; j < p.n; j++) {
      const t = randInt(j + 1);
      chosen.add(chosen.has(t) ? j : t);
    }
    for (const s of p.starts) if (chosen.has(s)) count++;
  }
  return count;
}
const early = summarize(pages.filter(p => p.page_index <= 27));
const later = summarize(pages.filter(p => p.page_index >= 28));
let exceed = 0, sum = 0;
for (let i = 0; i < B; i++) {
  const x = simulate(later.rows); sum += x;
  if (x >= later.observed) exceed++;
}
console.log(JSON.stringify({
  experiment: "EXP-027", rune_index: eaIndex, split: "LP2 page_index 0-27 vs 28-55",
  early: { observed: early.observed, expected: early.expected, lineStarts: early.lineStarts, runes: early.runes, eaTotal: early.eaTotal },
  later_holdout: { observed: later.observed, expected: later.expected, lineStarts: later.lineStarts, runes: later.runes, eaTotal: later.eaTotal },
  null: "Within each later-half page, uniformly relocate the page's fixed number of EA runes among all rune positions; preserve the observed line-start slots.",
  draws: B, exceedances: exceed, add_one_upper_tail_p: (exceed + 1) / (B + 1),
  simulated_null_mean: sum / B, seed: "0x270027",
  caveat: "Exploratory post-hoc split, not preregistered or an independent dataset; does not establish a cipher or intentional encoding."
}, null, 2));
