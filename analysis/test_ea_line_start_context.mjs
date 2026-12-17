#!/usr/bin/env node
// EXP-028: Does a line-initial EA have a distinctive following rune?
// Usage: node analysis/test_ea_line_start_context.mjs path/to/PAGES.json
import fs from "node:fs";
const data = JSON.parse(fs.readFileSync(process.argv[2] ?? "PAGES.json", "utf8"));
const pages = data.pages.filter(p => p.page_index <= 55 && p.rune_indices?.length);
const rows = [];
for (const p of pages) {
  const n = p.rune_indices.length;
  const starts = new Set([0, ...(p.segment_boundaries?.line_break_offsets ?? [])
    .filter(x => Number.isInteger(x) && x > 0 && x < n)]);
  const occurrences = [];
  for (let i = 0; i < n - 1; i++) {
    if (p.rune_indices[i] === 28) occurrences.push({ next: p.rune_indices[i + 1], lineStart: starts.has(i) ? 1 : 0 });
  }
  rows.push(occurrences);
}
function mutualInformation(groups) {
  const joint = new Map(), runeCounts = new Map(), labelCounts = [0, 0];
  let total = 0;
  for (const group of groups) for (const item of group) {
    total++;
    const key = item.next + "," + item.lineStart;
    joint.set(key, (joint.get(key) ?? 0) + 1);
    runeCounts.set(item.next, (runeCounts.get(item.next) ?? 0) + 1);
    labelCounts[item.lineStart]++;
  }
  let mi = 0;
  for (const [key, count] of joint) {
    const [rune, label] = key.split(",").map(Number);
    mi += count / total * Math.log2(count * total / (runeCounts.get(rune) * labelCounts[label]));
  }
  return mi;
}
const observed = mutualInformation(rows);
let seed = 0x280028;
function randomUint32() { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed >>> 0; }
function randInt(n) { return Math.floor(randomUint32() / 4294967296 * n); }
const draws = 50000;
let exceedances = 0, sum = 0;
for (let b = 0; b < draws; b++) {
  const simulated = rows.map(group => {
    const labels = group.map(x => x.lineStart);
    // Shuffle labels within page, preserving the page's number of line-initial EA occurrences.
    for (let i = labels.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [labels[i], labels[j]] = [labels[j], labels[i]];
    }
    return group.map((x, i) => ({ next: x.next, lineStart: labels[i] }));
  });
  const value = mutualInformation(simulated);
  sum += value;
  if (value >= observed) exceedances++;
}
console.log(JSON.stringify({
  experiment: "EXP-028",
  question: "Is the following rune associated with whether an EA occurrence begins a line?",
  ea_occurrences: rows.reduce((n, x) => n + x.length, 0),
  line_initial_ea: rows.flat().filter(x => x.lineStart).length,
  statistic: "Mutual information between following-rune identity (29 categories) and line-start label",
  observed_MI_bits: observed,
  null: "Within each page, shuffle line-start labels among EA occurrences, preserving the exact number of line-initial EA occurrences per page and all following-rune values.",
  draws, exceedances,
  add_one_upper_tail_p: (exceedances + 1) / (draws + 1),
  simulated_null_mean_MI_bits: sum / draws,
  seed: "0x280028",
  caveat: "Exploratory; sparse categories and curated corpus segmentation. A null result does not prove independence."
}, null, 2));
