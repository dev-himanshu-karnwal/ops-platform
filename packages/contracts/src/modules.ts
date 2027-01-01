export const MODULES = [
  'platform',
  'hrms',
  'crm',
  'projects',
  'assets',
  'cms',
] as const;
export type ModuleName = (typeof MODULES)[number];
