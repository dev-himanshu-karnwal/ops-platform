import { getEnv } from '@ops/config';
import type { CookieOptions, Request, Response } from 'express';

const NAME = 'ops_admin';

// No end date: the browser drops it when it closes, and the database decides
// when the session ends.
const options = (): CookieOptions => ({
  path: '/api/admin',
  httpOnly: true,
  sameSite: 'strict',
  secure: getEnv().COOKIE_SECURE,
});

export const setSessionCookie = (res: Response, token: string) =>
  res.cookie(NAME, token, options());

export const clearSessionCookie = (res: Response) =>
  res.clearCookie(NAME, options());

export const readSessionCookie = (req: Request): string | undefined =>
  req.headers.cookie
    ?.split('; ')
    .find((part) => part.startsWith(`${NAME}=`))
    ?.slice(NAME.length + 1);
