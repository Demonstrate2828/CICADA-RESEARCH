#!/usr/bin/env node
// EXP-019: rune identity vs within-word position, with page-stratified permutation.
import fs from "node:fs";

const path = process.argv[2] ?? "PAGES.json";
const B = Number(process.argv[3] ?? 5000);
const data = JSON.parse(fs.readFileSync(path, "utf8"));
const pages = data.pages.filter(p => p.status === "unsolved" && p.rune_indices?.length);

const strata = pages.map(p => {
  const lengths = p.segment_boundaries?.word_lengths;
  if (!Array.isArray(lengths) || lengths.reduce((a, b) => a + b, 0) !== p.rune_indices.length) {
    throw new Error(`word-length partition mismatch on page ${p.page_index}`);
  }
  const pos = [];
  for (const len of lengths) {
    if (!Number.isInteger(len) || len < 1) throw new Error("invalid word length");
    for (let k = 0; k < len; k++) pos.push(len === 1 ? 3 : k === 0 ? 0 : k === len - 1 ? 2 : 1);
  }
  return { page: p.page_index, runes: p.rune_indices.slice(), pos, words: lengths.length };
});

function mutualInformation(rows) {
  const n = rows.length, rune = new Map(), pos = new Map(), joint = new Map();
  for (const [x, y] of rows) {
    rune.set(x, (rune.get(x) ?? 0) + 1);
    pos.set(y, (pos.get(y) ?? 0) + 1);
    const key = x * 4 + y;
    joint.set(key, (joint.get(key) ?? 0) + 1);
  }
  let mi = 0;
  for (const [key, count] of joint) {
    const x = Math.floor(key / 4), y = key % 4;
    mi += (count / n) * Math.log2((count * n) / (rune.get(x) * pos.get(y)));
  }
  return mi;
}

const observedRows = strata.flatMap(p => p.runes.map((r, i) => [r, p.pos[i]]));
const observed = mutualInformation(observedRows);
let seed = 0x00190019;
function random() {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const nullValues = [];
for (let b = 0; b < B; b++) {
  const rows = [];
  for (const p of strata) {
    const shuffled = p.runes.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const k = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[k]] = [shuffled[k], shuffled[i]];
    }
    for (let i = 0; i < shuffled.length; i++) rows.push([shuffled[i], p.pos[i]]);
  }
  nullValues.push(mutualInformation(rows));
}
const mean = nullValues.reduce((a, b) => a + b, 0) / B;
const sd = Math.sqrt(nullValues.reduce((a, b) => a + (b - mean) ** 2, 0) / (B - 1));
const lower = nullValues.filter(x => x <= observed).length;
const upper = nullValues.filter(x => x >= observed).length;
const twoSided = nullValues.filter(x => Math.abs(x - mean) >= Math.abs(observed - mean)).length;
const sorted = nullValues.slice().sort((a, b) => a - b);
const positionCounts = [0, 0, 0, 0];
for (const p of strata) for (const x of p.pos) positionCounts[x]++;

console.log(JSON.stringify({
  experiment: "EXP-019",
  pages: strata.length,
  runes: observedRows.length,
  words: strata.reduce((s, p) => s + p.words, 0),
  positionClasses: ["initial", "interior", "final", "singleton"],
  positionCounts,
  observedMI_bits: observed,
  nullMean: mean,
  nullSD: sd,
  z: (observed - mean) / sd,
  pUpperAddOne: (upper + 1) / (B + 1),
  pTwoSidedAddOne: (twoSided + 1) / (B + 1),
  nullQ95: sorted[Math.floor(0.95 * B)],
  draws: B,
  seed: "0x00190019"
}, null, 2));
