import type { ActivityEntry, ActivityType } from '@ops/contracts';
import { MODULES } from './modules';

/** How each type is shown in the filter. */
export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  tenant: 'Tenants',
  module: 'Modules',
  admin: 'Admins',
  login: 'Logins',
};

/** What happened, in words. An action we don't know is shown as it is. */
export function describe({
  action,
  details,
  targetAdminName,
}: ActivityEntry): string {
  const module = details.module ? MODULES[details.module].name : 'a module';
  switch (action) {
    case 'tenant.created':
      return 'Created the tenant';
    case 'tenant.updated':
      return 'Changed the details';
    case 'tenant.suspended':
      return `Suspended the tenant: ${details.reason}`;
    case 'tenant.reactivated':
      return 'Reactivated the tenant';
    case 'module.turned_on':
      return `Turned on ${module}`;
    case 'module.turned_off':
      return `Turned off ${module}`;
    case 'admin.created':
      return `Created the admin ${targetAdminName}`;
    case 'admin.enabled':
      return `Enabled ${targetAdminName}`;
    case 'admin.disabled':
      return `Disabled ${targetAdminName}`;
    case 'admin.password_changed':
      return 'Changed their password';
    case 'login.succeeded':
      return 'Logged in';
    case 'login.failed':
      return `Failed login for ${details.email}`;
    case 'login.ended':
      return 'Logged out';
    case 'login.others_ended':
      return 'Logged out their other devices';
    default:
      return action;
  }
}

/** Each value that changed, before and after. */
export function changesIn({
  details: { before, after },
}: ActivityEntry): [before: string, after: string][] {
  if (!before || !after) return [];
  return (['name', 'timezone'] as const)
    .filter((key) => before[key] !== after[key])
    .map((key) => [before[key], after[key]]);
}

export function whoDid({ action, adminName }: ActivityEntry): string {
  return adminName ?? (action === 'login.failed' ? 'Unknown' : 'The server');
}
