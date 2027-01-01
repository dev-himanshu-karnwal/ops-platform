# Architecture

A **modular monolith**: one API deployment, split into modules that could each
become a service later.

```mermaid
flowchart LR
  web[Web app] --> api[API]
  admin[Admin app] --> api
  api --> modules[Modules]
  modules -->|database functions| pg[(Postgres)]
  api -->|adds jobs| redis[(Redis)]
  redis --> worker[Worker]
```

## Folders

| Folder                | Holds                                                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| `apps/api`            | HTTP entry point. Wires modules together, no logic                                                 |
| `apps/worker`         | Runs queue jobs                                                                                    |
| `apps/web`            | The app tenants will use                                                                           |
| `apps/admin`          | The admin app, deployed separately. Login, My account and Tenants are real, the rest is dummy data |
| `apps/db-studio`      | Local database workbench, never deployed. Talks straight to Postgres                               |
| `modules/*`           | Backend domains: platform, hrms, crm, projects, assets, cms                                        |
| `packages/contracts`  | Zod schemas and types shared by backend and frontend                                               |
| `packages/config`     | Loads and validates environment variables                                                          |
| `packages/db`         | Postgres pool, `Database.call()` and the migration runner                                          |
| `packages/events`     | Queue names and job data types                                                                     |
| `packages/api-client` | TanStack Query hooks                                                                               |
| `packages/ui`         | Shared React components                                                                            |
| `database/*`          | SQL for each module                                                                                |

## Rules

| Rule                                                                       | Enforced by          |
| -------------------------------------------------------------------------- | -------------------- |
| A module never imports another module                                      | ESLint               |
| A shared package never imports a module                                    | ESLint               |
| Web apps never import modules, `@ops/db` or `@ops/events`                  | ESLint               |
| The API can only run database functions, never touch tables                | Postgres permissions |
| A tenant only reaches its own rows                                         | Row-level security   |
| A module only calls functions in its own schema                            | Code review          |
| No joins across schemas; foreign keys only to `platform` tenants and users | Code review          |

When one module needs something from another, publish an event or add a public
interface in a shared package. Don't reach into the other module.

Inside a module, follow [Code structure](code-structure.md).

## How a request travels

Take a list of employees as an example. It isn't built yet.

1. A page uses a hook from `@ops/api-client`, such as `useEmployees()`.
2. The browser calls `/api/hrms/employees` on the web app's own address.
3. Next.js forwards it to the API.
4. The HRMS controller calls
   `db.callAsTenant(tenantId, 'hrms', 'employee_list')`.
5. Postgres runs `hrms.employee_list()` and returns that tenant's rows.
6. The result is checked against the shared contract, on both the API and the
   client.

## Where logic goes

| Kind of logic                                       | Place              |
| --------------------------------------------------- | ------------------ |
| Reading and writing data, atomic multi-table writes | Database functions |
| Workflows, approvals, policies, permissions         | NestJS modules     |
| Slow or scheduled work                              | Worker             |
| Display and form state                              | Web apps           |

## Shared data: users, roles, permissions

> Planned. Only tenants and admins have tables so far.

The `platform` module owns everything common: tenants, users, memberships,
roles, permissions and settings. Other modules never keep their own copy.

| Need                                 | How a module gets it                                                                      |
| ------------------------------------ | ----------------------------------------------------------------------------------------- |
| Who is calling, and for which tenant | From the session, checked once by a shared guard in the API                               |
| May they do this?                    | The module declares a permission such as `hrms.leave.approve`; the shared guard checks it |
| Link a row to a person               | A `user_id` column with a foreign key to `platform` users                                 |
| Show a person's name                 | A public platform lookup that takes many IDs at once                                      |
| Extra facts about a person           | Its own table, for example `hrms.employees` with `user_id`                                |

So `platform.users` holds only login identity. Joining date and salary belong to
HRMS, and sales targets belong to CRM.
