import { createHash, randomBytes } from 'node:crypto';

/** Every issued key starts with this, so a leaked key is easy to recognise in a scan. */
export const KEY_PREFIX = 'mcc_';

/** A new key: the prefix and 32 random bytes in base64url. */
export function generateApiKey(): string {
  return KEY_PREFIX + randomBytes(32).toString('base64url');
}

/** The SHA-256 of a key in hex, the only form that is stored. */
export function hashApiKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

/** The first characters of a key, kept so an admin can tell keys apart. */
export function displayPrefix(key: string): string {
  return key.slice(0, 12);
}
