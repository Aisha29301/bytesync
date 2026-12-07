// Writes ANSWER-KEY.md: the 100-point answer for every prompt. For the team only;
// it is git-ignored and must never be deployed with the game.
//   npm run answer-key
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadBank } from './lib.mjs';

const bank = loadBank();
const parts = s => s.split('/').map(x => x.trim()).filter(Boolean);
let md = `# ByteSync answer key

Each prompt has exactly one **Edge case** answer worth 100. Answer all 7 prompts in a round with it and the round scores 700 / 700.

Rounds are picked at random for each browser, so there is no fixed order: find the prompt on screen in the tables below. Spelling is forgiving (case, spaces, hyphens and plurals don't matter); other accepted spellings are in brackets.

Team use only. Don't deploy this file with the game. Regenerate it with \`npm run answer-key\` after editing data.js.

`;
for (const t of bank) {
  md += `## ${t.name} (${t.P.length} prompts)\n\n| Prompt | Answer for 100 | Why it is the edge case |\n|---|---|---|\n`;
  for (const P of t.P) {
    const [name, ...alts] = parts(P.edge);
    const cell = s => String(s).replace(/\|/g, '\\|');
    md += `| ${cell(P.q)} | **${cell(name)}**${alts.length ? ` (${cell(alts.join(', '))})` : ''} | ${cell(P.note)} |\n`;
  }
  md += '\n';
}
fs.writeFileSync(path.join(ROOT, 'ANSWER-KEY.md'), md);
console.log(`Wrote ANSWER-KEY.md (${bank.reduce((n, t) => n + t.P.length, 0)} prompts).`);
