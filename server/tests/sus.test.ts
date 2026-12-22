import { describe, expect, it } from 'vitest';
import { interpretSus, summarise, susScore } from '../src/lib/sus.js';

describe('SUS scoring', () => {
  it('scores the best possible answers as 100', () => expect(susScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1])).toBe(100));
  it('scores the worst possible answers as 0', () => expect(susScore([1, 5, 1, 5, 1, 5, 1, 5, 1, 5])).toBe(0));
  it('scores all-neutral answers as 50', () => expect(susScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3])).toBe(50));
  it('handles a mixed example correctly', () => {
    // odd: (4-1)+(4-1)+(5-1)+(4-1)+(3-1)=15 ; even: (5-2)+(5-1)+(5-2)+(5-2)+(5-1)=17 ; (15+17)*2.5=80
    expect(susScore([4, 2, 4, 1, 5, 2, 4, 2, 3, 1])).toBe(80);
  });
  it('rejects invalid input', () => {
    expect(() => susScore([1, 2, 3])).toThrow();
    expect(() => susScore([0, 2, 3, 4, 5, 1, 2, 3, 4, 5])).toThrow();
  });
  it('interprets scores', () => {
    expect(interpretSus(90).grade).toBe('A');
    expect(interpretSus(68).aboveAverage).toBe(false);
    expect(interpretSus(40).grade).toBe('F');
  });
  it('summarises a set of scores', () => {
    expect(summarise([])).toBeNull();
    expect(summarise([70, 80, 90])).toMatchObject({ n: 3, mean: 80, median: 80, min: 70, max: 90 });
  });
});
