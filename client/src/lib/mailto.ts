/**
 * Builds a mailto: link with properly encoded subject and body (RFC 6068).
 * Line breaks are encoded as CRLF (%0D%0A) so email apps keep paragraphs.
 * Pass no address to open a draft with an empty "To" field.
 */
export function buildMailto(subject: string, body: string, to?: string): string {
  const enc = (s: string) => encodeURIComponent(s.replace(/\r?\n/g, '\r\n'));
  const address = to ? encodeURIComponent(to).replace(/%40/g, '@') : '';
  return `mailto:${address}?subject=${enc(subject)}&body=${enc(body)}`;
}

/** Many email apps truncate very long mailto links; warn beyond this length. */
export const MAILTO_SAFE_LENGTH = 1800;
