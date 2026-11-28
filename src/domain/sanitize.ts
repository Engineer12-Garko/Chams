/**
 * Strip ASCII control characters and cap length before anything is stored.
 * React already escapes text on render; this stops odd input from being persisted.
 */
export function sanitizeText(input: string, max: number): string {
  return (
    input
      // Control characters are the point of this filter; the class is intentional.
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max)
  );
}

/** Keep line breaks in longer notes, but still drop control characters other than newline. */
export function sanitizeMultiline(input: string, max: number): string {
  return (
    input
      // Keep newlines; drop every other ASCII control character.
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '')
      .trim()
      .slice(0, max)
  );
}
