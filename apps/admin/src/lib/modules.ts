import type { TenantModule } from '@ops/contracts';

/** How each module is shown. */
export const MODULES: Record<TenantModule, { name: string; about: string }> = {
  hrms: { name: 'HRMS', about: 'Employees, attendance, leave' },
  projects: { name: 'Projects', about: 'Projects, tasks, timesheets' },
  crm: { name: 'CRM', about: 'Contacts, deals, pipeline' },
  assets: { name: 'Assets', about: 'Devices and tool access' },
  cms: { name: 'CMS', about: 'Website pages and posts' },
};
