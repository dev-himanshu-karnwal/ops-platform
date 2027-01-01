'use client';

import { useAdminChange } from './use-admin-change.js';

/** Also logs them out everywhere. */
export const useDisableAdmin = (id: string) => useAdminChange(id, 'disable');

export const useEnableAdmin = (id: string) => useAdminChange(id, 'enable');
