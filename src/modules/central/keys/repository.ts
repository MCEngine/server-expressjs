import type { Kysely } from 'kysely';
import type { Database } from '../../../db/schema.js';

/** A stored key, without its hash. */
export interface ApiKeyRecord {
  id: string;
  name: string;
  key_prefix: string;
  scopes: string[];
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
}

export interface NewApiKey {
  id: string;
  name: string;
  key_prefix: string;
  key_hash: string;
  scopes: string[];
}

/** Every query behind `central_api_keys`. */
export interface ApiKeyRepository {
  /** Inserts a key; false when the name is taken. */
  insert(key: NewApiKey, at: string): Promise<boolean>;
  list(): Promise<ApiKeyRecord[]>;
  /** The key with this hash when it is not revoked. */
  findActiveByHash(hash: string): Promise<ApiKeyRecord | undefined>;
  /** Marks a key revoked; false when no active key has the name. */
  revoke(name: string, at: string): Promise<boolean>;
  touch(id: string, at: string): Promise<void>;
}

const columns = ['id', 'name', 'key_prefix', 'scopes', 'created_at', 'last_used_at', 'revoked_at'] as const;

type Row = { scopes: string } & Omit<ApiKeyRecord, 'scopes'>;

const toRecord = (row: Row): ApiKeyRecord => ({ ...row, scopes: row.scopes.split(',') });

export function createApiKeyRepository(db: Kysely<Database>): ApiKeyRepository {
  return {
    insert: async (key, at) => {
      const taken = await db.selectFrom('central_api_keys').select('id').where('name', '=', key.name).executeTakeFirst();
      if (taken !== undefined) return false;
      await db
        .insertInto('central_api_keys')
        .values({ ...key, scopes: key.scopes.join(','), created_at: at, last_used_at: null, revoked_at: null })
        .execute();
      return true;
    },

    list: async () => (await db.selectFrom('central_api_keys').select(columns).orderBy('name').execute()).map(toRecord),

    findActiveByHash: async (hash) => {
      const row = await db
        .selectFrom('central_api_keys')
        .select(columns)
        .where('key_hash', '=', hash)
        .where('revoked_at', 'is', null)
        .executeTakeFirst();
      return row === undefined ? undefined : toRecord(row);
    },

    revoke: async (name, at) => {
      const result = await db
        .updateTable('central_api_keys')
        .set({ revoked_at: at })
        .where('name', '=', name)
        .where('revoked_at', 'is', null)
        .executeTakeFirst();
      return Number(result.numUpdatedRows) > 0;
    },

    touch: async (id, at) => {
      await db.updateTable('central_api_keys').set({ last_used_at: at }).where('id', '=', id).execute();
    },
  };
}
