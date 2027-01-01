import { z } from 'zod';
import { toDbError } from './db';

const LOCAL_HOST = /^(localhost|127\.0\.0\.1)(:\d+)?$/;

/**
 * Blocks other websites open in the same browser. The Host check stops DNS
 * rebinding. The custom header can't be sent across sites without permission,
 * which this app never gives.
 */
function isOwnPage(req: Request): boolean {
  return (
    LOCAL_HOST.test(req.headers.get('host') ?? '') &&
    req.headers.get('x-db-studio') === '1' &&
    ['same-origin', null].includes(req.headers.get('sec-fetch-site'))
  );
}

/** Wraps every API route with the origin check, parsing and error replies. */
export function route<T>(
  schema: z.ZodType<T>,
  work: (input: T, signal: AbortSignal) => Promise<unknown>,
) {
  return async (req: Request): Promise<Response> => {
    if (!isOwnPage(req)) {
      return Response.json({ message: 'Blocked' }, { status: 403 });
    }
    const input = schema.safeParse(await req.json().catch(() => undefined));
    if (!input.success) {
      const message = z.prettifyError(input.error);
      return Response.json({ message }, { status: 400 });
    }
    try {
      return Response.json((await work(input.data, req.signal)) ?? null);
    } catch (err) {
      return Response.json(toDbError(err), { status: 500 });
    }
  };
}
