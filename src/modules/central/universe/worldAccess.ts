import type { Kysely } from 'kysely';
import type { Database } from '../../../db/schema.js';
import { createAccessRuleStore, type MembershipLookup } from '../access/index.js';
import type { WorldAccess } from './routes.js';

/** The world access rules both plugins share, in `universe_world_access`. */
export function createWorldAccess(db: Kysely<Database>, membership: MembershipLookup): WorldAccess {
  return { rules: createAccessRuleStore(db, { table: 'universe_world_access', subjectColumn: 'world_id' }), membership };
}
