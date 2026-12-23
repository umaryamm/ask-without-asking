/** Small text helpers used by the request builder. */

export const collapse = (s: string | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

/** Remove trailing punctuation so text can be embedded mid-sentence. */
export const stripEnd = (s: string) => collapse(s).replace(/[\s.,;:!]+$/, '');

export function capitalise(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/** Lower-case the first letter unless it looks like an acronym or a name ("LMS", "I"). */
export function lowerFirst(s: string): string {
  if (!s) return s;
  if (/^(I\b|I'|[A-Z]{2,}|[A-Z][a-z]*[A-Z])/.test(s)) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/** Turn free text into a proper sentence: capitalised, ending with punctuation. */
export function asSentence(s: string | undefined): string {
  const t = collapse(s);
  if (!t) return '';
  const fixedI = t.replace(/\bi\b/g, 'I');
  const cap = capitalise(fixedI);
  return /[.!?…"')]$/.test(cap) ? cap : `${cap}.`;
}

export function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

export function formatDate(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** "8 January 2027": unambiguous, whatever order the browser's date field uses. */
export function formatDateLong(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** Finds [placeholders] the student still needs to fill in. */
export function findPlaceholders(text: string): string[] {
  return [...new Set(text.match(/\[[^\]\n]{2,40}\]/g) ?? [])];
}
