import type { RequestHandler } from 'express';
import { errors } from '../../errors.js';
import { grants, type CentralAuthenticator, type CentralCaller, type CentralScope } from './keys/index.js';

/** Where the guard leaves the caller for the middleware after it. */
export const CALLER_LOCAL = 'centralCaller';

/** Reads the bearer secret from an `Authorization` header, if there is one. */
export function bearerOf(header: string | undefined): string | undefined {
  const match = /^Bearer\s+(.+)$/i.exec(header ?? '');
  return match === null ? undefined : match[1]!.trim();
}

/**
 * Admits a request whose bearer secret is the master key or an issued key
 * scoped to `scope`. A game server is not a person and holds no session, so
 * this is the only credential on the central plugin routes.
 */
export function requireCentralKey(auth: CentralAuthenticator, scope: CentralScope): RequestHandler {
  return (req, res, next) => {
    const presented = bearerOf(req.get('authorization'));
    if (presented === undefined) {
      next(errors.unauthorized('invalid_server_token', 'A valid central server key is required.'));
      return;
    }
    auth
      .authenticate(presented)
      .then((caller: CentralCaller | undefined) => {
        if (caller === undefined) {
          next(errors.unauthorized('invalid_server_token', 'A valid central server key is required.'));
        } else if (!grants(caller.scopes, scope)) {
          next(errors.forbidden('scope_denied', `This key is not scoped to ${scope}.`, { scope }));
        } else {
          res.locals[CALLER_LOCAL] = caller;
          next();
        }
      })
      .catch(next);
  };
}
