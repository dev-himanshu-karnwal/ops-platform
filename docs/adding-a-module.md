# Adding a module

This example adds `helpdesk`.

1. **Name it.** Add `'helpdesk'` to `MODULES` in
   `packages/contracts/src/modules.ts`.
2. **Create the package.** Copy `modules/hrms` to `modules/helpdesk` without its
   `dist` and `node_modules` folders. Rename the files and classes, and set the package name to `@ops/module-helpdesk`.
3. **Add its SQL.** Put tables in `database/helpdesk/migrations/` and functions
   in `database/helpdesk/functions/`. See [Database](database.md).
4. **Register it with TypeScript.** Add `modules/helpdesk` to `references` in the
   root `tsconfig.json` and in `apps/api/tsconfig.json`.
5. **Add it to the API.** Add `"@ops/module-helpdesk": "workspace:*"` to
   `apps/api/package.json`, then import `HelpdeskModule` in
   `apps/api/src/app.module.ts`.
6. **Install, migrate and run.**

   ```bash
   pnpm install
   pnpm db:migrate
   pnpm dev
   ```

7. **Check it.** `pnpm db:migrate` prints a line for `helpdesk`, and
   http://localhost:4000/api/health still shows `ok`.

Lay out its files as in [Code structure](code-structure.md). Run `pnpm lint` and `pnpm typecheck` before you push.
