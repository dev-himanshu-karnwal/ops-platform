import type { ModuleName } from '@ops/contracts';

/** Each module owns one MySQL schema, e.g. ops_hrms. */
export const schemaName = (module: ModuleName) => `ops_${module}`;
