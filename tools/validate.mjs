// Checks data.js for problems that would break the game: spellings shared by two answers,
// missing tiers or edge answers, and repeated prompts. Run it after editing data.js by hand.
//   npm run validate
import { loadBank, validateBank, printReport } from './lib.mjs';

const bank = loadBank();
const report = validateBank(bank);
printReport(report, 'data.js');
console.log(`Prompts: ${bank.map(t => `${t.id} ${t.P.length}`).join(', ')}.`);
process.exit(report.errors.length ? 1 : 0);
