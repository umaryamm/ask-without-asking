import { describe, expect, it } from 'vitest';
import { buildMailto } from '../mailto';
import { asSentence, findPlaceholders, joinList, lowerFirst } from '../text';

describe('buildMailto', () => {
  it('encodes subject and body, with CRLF line breaks', () => {
    const url = buildMailto('Lab 6 & help?', 'Dear Sir,\n\nThanks = yes', 'it.desk@example.edu');
    expect(url).toBe('mailto:it.desk@example.edu?subject=Lab%206%20%26%20help%3F&body=Dear%20Sir%2C%0D%0A%0D%0AThanks%20%3D%20yes');
  });
  it('leaves the recipient empty when none is given', () => {
    expect(buildMailto('a', 'b').startsWith('mailto:?subject=')).toBe(true);
  });
});

describe('text helpers', () => {
  it('turns fragments into sentences and fixes lone “i”', () => expect(asSentence('i tried twice')).toBe('I tried twice.'));
  it('keeps existing punctuation', () => expect(asSentence('Is this right?')).toBe('Is this right?'));
  it('keeps acronyms when lower-casing', () => {
    expect(lowerFirst('LMS is down')).toBe('LMS is down');
    expect(lowerFirst('The page')).toBe('the page');
  });
  it('joins lists naturally', () => expect(joinList(['a', 'b', 'c'])).toBe('a, b and c'));
  it('finds unfilled placeholders', () => expect(findPlaceholders('Hi [Your name], [Your name] [Class]')).toEqual(['[Your name]', '[Class]']));
});
