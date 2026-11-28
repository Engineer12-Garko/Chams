/**
 * Demo password digest. SHA-256 is not a password hash: it is here so the raw
 * password is not written to localStorage. A real deployment needs a server
 * and a slow hash. See NFR-04.
 */
export async function digestPassword(password: string, salt: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function createSalt(): string {
  return crypto.randomUUID();
}

export function createId(): string {
  return crypto.randomUUID();
}
