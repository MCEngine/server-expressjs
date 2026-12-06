import type { RuleAccount } from './decision.js';

/** Reads the membership type an account holds at a moment, if any. */
export interface MembershipLookup {
  activeType(account: RuleAccount, at: Date): Promise<string | null>;
}

/** A lookup for a deployment that keeps no memberships: nobody holds a type. */
export const NO_MEMBERSHIP: MembershipLookup = { activeType: () => Promise.resolve(null) };
