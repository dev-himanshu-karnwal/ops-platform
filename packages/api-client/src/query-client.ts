import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError, isLoggedOut } from './request.js';
import { ME_KEY } from './admin/keys.js';

export function createClient(): QueryClient {
  // A call that says "log in first" makes the app check who is logged in.
  const onError = (error: unknown, key: readonly unknown[] = []) => {
    if (isLoggedOut(error) && key.join() !== ME_KEY.join()) {
      client.invalidateQueries({ queryKey: ME_KEY });
    }
  };
  const client = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => onError(error, query.queryKey),
    }),
    mutationCache: new MutationCache({ onError: (error) => onError(error) }),
    defaultOptions: {
      queries: {
        // Asking again doesn't change a refusal.
        retry: (failures, error) =>
          failures < 2 && !(error instanceof ApiError && error.status < 500),
      },
    },
  });
  return client;
}
