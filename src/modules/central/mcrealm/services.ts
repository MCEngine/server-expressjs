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
import { createAccessRuleStore, type AccessRuleStore } from '../access/index.js';
import { createCentralRealmRepository, type CentralRealmRepository } from './repository.js';
import { createInstanceServices, type InstanceServices } from './instances/index.js';

/** MCRealm's central storage: the shared tables, its realms, and its pages kept per realm. */
export interface CentralRealmServices {
  readonly universe: UniverseRepository;
  readonly realms: CentralRealmRepository;
  readonly pages: PageStore;
  readonly worldAccess: WorldAccess;
  readonly realmRules: AccessRuleStore;
  readonly instances: InstanceServices;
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
    worldAccess: createWorldAccess(db),
    realmRules: createAccessRuleStore(db, { table: 'mcrealm_realm_access', subjectColumn: 'realm_id' }),
    instances: createInstanceServices(db),
  };
}
