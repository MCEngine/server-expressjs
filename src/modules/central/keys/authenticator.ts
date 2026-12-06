import { createHash, timingSafeEqual } from 'node:crypto';
import { EVERY_SCOPE } from './scopes.js';
import type { ApiKeyService } from './service.js';

/** Who sent a central request, and which route families it may call. */
export interface CentralCaller {
  /** `master` for the deployment's master key, otherwise the key's id. */
  id: string;
  scopes: readonly string[];
}

/** Turns a presented bearer secret into a caller, or nothing. */
export interface CentralAuthenticator {
  authenticate(presented: string): Promise<CentralCaller | undefined>;
}

const digest = (value: string): Buffer => createHash('sha256').update(value).digest();

/**
 * Accepts the master key (`MCCENTRAL_SERVER_API_KEY`) with every scope, or an
 * issued key with its own scopes. The master key is compared on hashes, so the
 * comparison is constant-time whatever the lengths are.
 */
export function createCentralAuthenticator(masterKey: string, keys: ApiKeyService): CentralAuthenticator {
  const master = digest(masterKey);
  return {
    authenticate: async (presented) => {
      if (timingSafeEqual(digest(presented), master)) return { id: 'master', scopes: [EVERY_SCOPE] };
      const record = await keys.recognise(presented);
      return record === undefined ? undefined : { id: record.id, scopes: record.scopes };
    },
  };
}
