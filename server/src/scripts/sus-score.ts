import { readFileSync } from 'node:fs';
import { interpretSus, summarise, susScore } from '../lib/sus.js';

/**
 * Usage: npm run sus -- ../docs/templates/sus-responses.csv
 * CSV columns: participant_id,q1,q2,...,q10  (one row per participant, blank rows ignored)
 */
const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run sus -- <path-to-sus-responses.csv>');
  process.exit(1);
}

const rows = readFileSync(file, 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'));
const [, ...data] = rows; // skip header

const scores: number[] = [];
for (const row of data) {
  const [id, ...cells] = row.split(',').map((c) => c.trim());
  if (cells.every((c) => c === '')) continue; // empty template row
  try {
    const score = susScore(cells.map(Number));
    const { adjective } = interpretSus(score);
    scores.push(score);
    console.log(`${id.padEnd(8)} SUS = ${score.toFixed(1).padStart(5)}  (${adjective})`);
  } catch (err) {
    console.error(`${id}: ${(err as Error).message}`);
  }
}

const s = summarise(scores);
if (!s) {
  console.log('No completed responses yet — fill in the CSV after running sessions with real participants.');
} else {
  console.log('\nSummary');
  console.log(`  Participants: ${s.n}`);
  console.log(`  Mean: ${s.mean.toFixed(1)}  Median: ${s.median.toFixed(1)}  SD: ${s.sd.toFixed(1)}  Range: ${s.min}–${s.max}`);
  console.log(`  Interpretation of mean: ${interpretSus(s.mean).adjective} (68 ≈ average)`);
}
