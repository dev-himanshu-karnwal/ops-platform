'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  adminSessionSchema,
  type ChangePassword,
  type Login,
  meSchema,
} from '@ops/contracts';
import { request } from './request.js';

/** Not for apps: the client uses it to notice that a session ended. */
export const ME_KEY = ['admin', 'me'];
const SESSIONS_KEY = ['admin', 'sessions'];

/** The logged-in super admin. Fails with 401 when nobody is logged in. */
export const useMe = () =>
  useQuery({
    queryKey: ME_KEY,
    queryFn: async () => meSchema.parse(await request('/admin/me')),
  });

export const useLogin = () =>
  useMutation({
    mutationFn: (body: Login) => request('/admin/login', 'POST', body),
  });

export const useLogout = () =>
  useMutation({ mutationFn: () => request('/admin/logout', 'POST') });

export const useSessions = () =>
  useQuery({
    queryKey: SESSIONS_KEY,
    queryFn: async () =>
      adminSessionSchema.array().parse(await request('/admin/me/sessions')),
  });

/** Both of these log out the other devices, so the list changes. */
function useSessionChange<T = void>(change: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: () => client.invalidateQueries({ queryKey: SESSIONS_KEY }),
  });
}
export const useChangePassword = () =>
  useSessionChange((body: ChangePassword) =>
    request('/admin/me/password', 'POST', body),
  );
export const useLogoutOthers = () =>
  useSessionChange(() => request('/admin/me/sessions', 'DELETE'));
