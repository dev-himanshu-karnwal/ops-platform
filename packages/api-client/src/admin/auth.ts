'use client';

import { useMutation } from '@tanstack/react-query';
import type { Login } from '@ops/contracts';
import { request } from '../request.js';

export const useLogin = () =>
  useMutation({
    mutationFn: (body: Login) => request('/admin/login', 'POST', body),
  });

export const useLogout = () =>
  useMutation({ mutationFn: () => request('/admin/logout', 'POST') });
