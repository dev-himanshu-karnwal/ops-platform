import { getEnv } from '@ops/config';

const randomIp = () =>
  `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 256)).join('.')}`;

/** Acts like one browser at its own address: it keeps its cookie. */
export function createBrowser(url: string) {
  const ip = randomIp();
  let cookie = '';
  return async (
    method: string,
    path: string,
    body?: object,
    origin = getEnv().ADMIN_ORIGIN,
  ) => {
    const res = await fetch(url + path, {
      method,
      headers: {
        origin,
        cookie,
        'content-type': 'application/json',
        'x-forwarded-for': ip,
      },
      body: body && JSON.stringify(body),
    });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0]!;
    const text = await res.text();
    return {
      status: res.status,
      body: text ? JSON.parse(text) : undefined,
      cookie: set,
    };
  };
}
