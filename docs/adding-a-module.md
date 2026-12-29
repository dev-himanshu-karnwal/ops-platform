# Adding a module

This example adds `helpdesk`.

1. **Name it.** Add `'helpdesk'` to `MODULES` in
   `packages/contracts/src/index.ts`.
2. **Create the package.** Copy `modules/hrms` to `modules/helpdesk` without its
   `dist` and `node_modules` folders. Rename the files, classes, route and
   schema name, and set the package name to `@ops/module-helpdesk`.
3. **Add its SQL.** Create `database/helpdesk/procedures/ping.sql`.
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

7. **Check it.** Open http://localhost:4000/api/helpdesk/ping. The web test page
   also shows a card for it.

Run `pnpm lint` and `pnpm typecheck` before you push.
