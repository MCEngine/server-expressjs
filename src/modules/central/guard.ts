import type { RequestHandler } from 'express';
import { errors } from '../../errors.js';
import { rawBodyOf } from '../../http/rawBody.js';
import { grants, type CentralAuthenticator, type CentralCaller, type CentralScope } from './keys/index.js';

/** Where the guard leaves the caller for the middleware after it. */
export const CALLER_LOCAL = 'centralCaller';

/**
 * Admits a request that carries the master key, or an issued key's signature
 * with `scope` among its scopes. A game server is not a person and holds no session, so
 * this is the only credential on the central plugin routes.
 */
export function requireCentralKey(auth: CentralAuthenticator, scope: CentralScope): RequestHandler {
  return (req, res, next) => {
    auth
      .authenticate({ authorization: req.get('authorization'), method: req.method, path: req.originalUrl, body: rawBodyOf(req) })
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
