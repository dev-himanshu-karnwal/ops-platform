# Architecture

A **modular monolith**: one API deployment, split into modules that could each
become a service later.

```mermaid
flowchart LR
  web[Web app] --> api[API]
  admin[Admin app] --> api
  api --> modules[Modules]
  modules -->|stored procedures| mysql[(MySQL)]
  api -->|adds jobs| redis[(Redis)]
  redis --> worker[Worker]
```

## Folders

| Folder                | Holds                                                       |
| --------------------- | ----------------------------------------------------------- |
| `apps/api`            | HTTP entry point. Wires modules together, no logic          |
| `apps/worker`         | Runs queue jobs                                             |
| `apps/web`            | The app companies will use                                  |
| `apps/admin`          | The super admin app, deployed separately                    |
| `modules/*`           | Backend domains: platform, hrms, crm, projects, assets, cms |
| `packages/contracts`  | Zod schemas and types shared by backend and frontend        |
| `packages/config`     | Loads and validates environment variables                   |
| `packages/db`         | MySQL pool, `Database.call()` and the migration runner      |
| `packages/events`     | Queue names and job data types                              |
| `packages/api-client` | TanStack Query hooks                                        |
| `packages/ui`         | Shared React components                                     |
| `database/*`          | SQL for each module                                         |

## Rules

| Rule                                                      | Enforced by       |
| --------------------------------------------------------- | ----------------- |
| A module never imports another module                     | ESLint            |
| A shared package never imports a module                   | ESLint            |
| Web apps never import modules, `@ops/db` or `@ops/events` | ESLint            |
| The API can only run stored routines, never touch tables  | MySQL permissions |
| A module only calls routines in its own schema            | Code review       |
| No joins or foreign keys across schemas                   | Code review       |

When one module needs something from another, publish an event or add a public
interface in a shared package. Don't reach into the other module.

## How a request travels

1. A page uses a hook from `@ops/api-client`, such as `usePing('hrms')`.
2. The browser calls `/api/hrms/ping` on the web app's own address.
3. Next.js forwards it to the API.
4. The HRMS controller calls `db.call('hrms', 'ping')`.
5. MySQL runs `ops_hrms.ping()` and returns rows.
6. The result is checked against the shared contract, on both the API and the
   client.

## Where logic goes

| Kind of logic                                       | Place             |
| --------------------------------------------------- | ----------------- |
| Reading and writing data, atomic multi-table writes | Stored procedures |
| Small reusable calculations in queries              | MySQL functions   |
| Workflows, approvals, policies, permissions         | NestJS modules    |
| Slow or scheduled work                              | Worker            |
| Display and form state                              | Web apps          |
