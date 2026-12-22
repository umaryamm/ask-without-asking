/**
 * System Usability Scale (Brooke, 1996) scoring.
 *
 * Each of the 10 items is answered on a 1–5 scale (1 = strongly disagree, 5 = strongly agree).
 *  - Odd-numbered items (positively worded):  contribution = response − 1
 *  - Even-numbered items (negatively worded): contribution = 5 − response
 * SUS score = sum of contributions × 2.5  → range 0–100.
 */
export function susScore(responses: number[]): number {
  if (responses.length !== 10) throw new Error(`SUS needs exactly 10 responses, got ${responses.length}.`);
  responses.forEach((r, i) => {
    if (!Number.isInteger(r) || r < 1 || r > 5) throw new Error(`Item ${i + 1} must be an integer from 1 to 5 (got ${r}).`);
  });
  const sum = responses.reduce((acc, r, i) => acc + (i % 2 === 0 ? r - 1 : 5 - r), 0);
  return sum * 2.5;
}

/**
 * Commonly used interpretation bands (Bangor, Kortum & Miller, 2009; Sauro, 2011).
 * 68 is the widely cited average across studies.
 */
export function interpretSus(score: number): { grade: string; adjective: string; aboveAverage: boolean } {
  const aboveAverage = score > 68;
  if (score >= 85) return { grade: 'A', adjective: 'Excellent', aboveAverage };
  if (score >= 72) return { grade: 'B', adjective: 'Good', aboveAverage };
  if (score >= 68) return { grade: 'C', adjective: 'OK (around average)', aboveAverage };
  if (score >= 51) return { grade: 'D', adjective: 'Poor — below average', aboveAverage };
  return { grade: 'F', adjective: 'Awful — major usability problems', aboveAverage };
}

export function summarise(scores: number[]) {
  if (scores.length === 0) return null;
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const sorted = [...scores].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const sd =
    scores.length > 1 ? Math.sqrt(scores.reduce((a, s) => a + (s - mean) ** 2, 0) / (scores.length - 1)) : 0;
  return { n: scores.length, mean, median, sd, min: sorted[0], max: sorted[sorted.length - 1] };
}
