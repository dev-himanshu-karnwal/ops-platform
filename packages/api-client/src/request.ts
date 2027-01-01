/** The API answered with an error. The message is fit to show. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
export const isLoggedOut = (error: unknown) =>
  error instanceof ApiError && error.status === 401;

/** Calls `/api` on the app's own address. Nothing is returned for a 204. */
export async function request(
  path: string,
  method = 'GET',
  body?: unknown,
): Promise<unknown> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.ok) return res.status === 204 ? undefined : res.json();

  const message =
    res.status < 500 && (await res.json().catch(() => undefined))?.message;
  throw new ApiError(
    message || 'Something went wrong. Please try again.',
    res.status,
  );
}
