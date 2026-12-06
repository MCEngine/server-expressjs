import { randomUUID } from 'node:crypto';
import { iso, type Clock } from '../../../lib/clock.js';
import { displayPrefix, generateApiKey, hashApiKey } from './keyFormat.js';
import type { ApiKeyRecord, ApiKeyRepository } from './repository.js';

/** How often `last_used_at` is written for one key, at most. */
const TOUCH_INTERVAL_MS = 60_000;

export interface IssuedKey {
  record: ApiKeyRecord;
  /** The key itself. It is shown once and never stored. */
  key: string;
}

/** Issues, lists, revokes and recognises scoped central API keys. */
export interface ApiKeyService {
  /** Undefined when another key already has this name. */
  issue(name: string, scopes: string[]): Promise<IssuedKey | undefined>;
  list(): Promise<ApiKeyRecord[]>;
  revoke(name: string): Promise<boolean>;
  /** The active key a presented secret belongs to. */
  recognise(presented: string): Promise<ApiKeyRecord | undefined>;
}

export function createApiKeyService(repo: ApiKeyRepository, clock: Clock): ApiKeyService {
  const now = () => iso(clock.now());

  const touchIfStale = async (record: ApiKeyRecord): Promise<void> => {
    const last = record.last_used_at === null ? 0 : new Date(record.last_used_at).getTime();
    if (clock.now().getTime() - last >= TOUCH_INTERVAL_MS) await repo.touch(record.id, now());
  };

  return {
    issue: async (name, scopes) => {
      const key = generateApiKey();
      const stored = { id: randomUUID(), name, key_prefix: displayPrefix(key), key_hash: hashApiKey(key), scopes };
      if (!(await repo.insert(stored, now()))) return undefined;
      const record = (await repo.findActiveByHash(stored.key_hash))!;
      return { record, key };
    },

    list: () => repo.list(),

    revoke: (name) => repo.revoke(name, now()),

    recognise: async (presented) => {
      const record = await repo.findActiveByHash(hashApiKey(presented));
      if (record !== undefined) await touchIfStale(record);
      return record;
    },
  };
}
