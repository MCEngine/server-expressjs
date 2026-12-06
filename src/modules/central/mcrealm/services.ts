import type { Kysely } from 'kysely';
import type { Database } from '../../../db/schema.js';
import {
  createPageStore,
  createUniverseRepository,
  createWorldAccess,
  type PageStore,
  type UniverseRepository,
  type WorldAccess,
} from '../universe/index.js';
import { NO_MEMBERSHIP } from '../access/index.js';
import { createCentralRealmRepository, type CentralRealmRepository } from './repository.js';

/** MCRealm's central storage: the shared tables, its realms, and its pages kept per realm. */
export interface CentralRealmServices {
  readonly universe: UniverseRepository;
  readonly realms: CentralRealmRepository;
  readonly pages: PageStore;
  readonly worldAccess: WorldAccess;
}

export function createCentralRealmServices(db: Kysely<Database>): CentralRealmServices {
  return {
    universe: createUniverseRepository(db),
    realms: createCentralRealmRepository(db),
    pages: createPageStore(db, {
      inventory: 'mcrealm_account_inventory',
      enderchest: 'mcrealm_account_enderchest',
      equipment: 'mcrealm_account_equipment',
    }),
    worldAccess: createWorldAccess(db, NO_MEMBERSHIP),
  };
}
