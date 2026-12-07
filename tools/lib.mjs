// Shared helpers for the prompt tools: load and validate the prompt bank (data.js).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA = path.join(ROOT, 'data.js');
export const PER_ROUND = 7;

// data.js and match.js are browser scripts that set window.*; run them in a sandbox.
function runBrowserScript(file) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  return sandbox.window;
}
export const M = runBrowserScript(path.join(ROOT, 'match.js')).LT_MATCH;

export function loadBank(file = DATA) {
  const topics = runBrowserScript(file).LT_TOPICS;
  if (!Array.isArray(topics)) throw new Error(`${file} does not set window.LT_TOPICS`);
  return topics;
}

const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();

// ---------- validation ----------
const STOPWORDS = new Set(['name', 'a', 'an', 'the', 'of', 'in', 'on', 'or', 'and', 'for', 'to', 'you', 'youd', 'would', 'that', 'with', 'from', 'one']);
const words = q => new Set(String(q).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !STOPWORDS.has(w)));
function similarity(a, b) {
  const A = words(a), B = words(b);
  if (!A.size || !B.size) return 0;
  let inter = 0; for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}

// Checks one prompt on its own.
export function checkPrompt(P) {
  const errors = [], warnings = [];
  if (!clean(P.q)) errors.push('prompt text is empty');
  else if (!/^Name\b/.test(P.q)) warnings.push('prompt does not start with "Name"');
  for (const t of ['hot', 'solid', 'tail', 'deep']) if (!P[t]) errors.push(`no ${t} answers`);
  if (!P.edge) errors.push('no edge answer');
  else if (P.edge.includes('|')) errors.push('more than one edge answer');
  if (!clean(P.note)) errors.push('edge answer has no note');
  else if (P.note.length > 320) warnings.push(`edge note is long (${P.note.length} characters)`);
  const pr = M.buildIndex(P);
  for (const c of pr.collisions) errors.push(`"${c.spelling}" is claimed by both "${c.takenBy}" (${c.takenByTier}) and "${c.answer}" (${c.tier})`);
  const names = new Set(pr.list.map(a => a.name));
  for (const k of Object.keys(P.notes || {})) if (!names.has(k)) errors.push(`note for "${k}", which is not an answer`);
  const n = pr.list.length;
  if (n < 15) errors.push(`only ${n} answers (need at least 15)`);
  else if (n < 20) warnings.push(`only ${n} answers (aim for 25 or more)`);
  return { errors, warnings };
}

// Checks a whole bank (array of topics). Returns {errors, warnings} as readable strings.
export function validateBank(topics) {
  const errors = [], warnings = [];
  const allQ = new Map();
  for (const t of topics) {
    if (!Array.isArray(t.P)) { errors.push(`${t.id}: no prompt list`); continue; }
    if (t.P.length < PER_ROUND * 2) warnings.push(`${t.id}: only ${t.P.length} prompts, so rounds repeat every other round (${PER_ROUND * 2}+ keeps back-to-back rounds fresh)`);
    const edges = new Map();
    t.P.forEach((P, i) => {
      const where = `${t.id} #${i + 1} "${P.q}"`;
      const r = checkPrompt(P);
      r.errors.forEach(e => errors.push(`${where}: ${e}`));
      r.warnings.forEach(w => warnings.push(`${where}: ${w}`));
      const key = M.norm(P.q);
      const prev = allQ.get(key);
      if (prev) (prev.topic === t.id ? errors : warnings).push(`${where}: same prompt as ${prev.where}`);
      else allQ.set(key, { topic: t.id, where });
      const ek = M.norm(String(P.edge).split('/')[0]);
      if (ek && edges.has(ek)) warnings.push(`${where}: same edge answer as ${edges.get(ek)}`);
      else if (ek) edges.set(ek, where);
    });
    for (let i = 0; i < t.P.length; i++) for (let j = i + 1; j < t.P.length; j++) {
      const s = similarity(t.P[i].q, t.P[j].q);
      if (s >= 0.75 && M.norm(t.P[i].q) !== M.norm(t.P[j].q)) warnings.push(`${t.id}: "${t.P[i].q}" and "${t.P[j].q}" look very similar`);
    }
  }
  return { errors, warnings };
}

export function printReport({ errors, warnings }, label) {
  for (const w of warnings) console.log(`  warning  ${w}`);
  for (const e of errors) console.log(`  ERROR    ${e}`);
  console.log(`${label}: ${errors.length} error${errors.length === 1 ? '' : 's'}, ${warnings.length} warning${warnings.length === 1 ? '' : 's'}`);
}
