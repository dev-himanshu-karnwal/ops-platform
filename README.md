# Ops Platform

In progress. The admin panel works, except Support access. The rest is setup only.

## Start

New here? Follow [Setup](docs/setup.md). If you're already set up:

```bash
nvm use
pnpm infra:up   # Postgres and Redis
pnpm dev
```

| App    | URL                            |
| ------ | ------------------------------ |
| Web    | http://localhost:3000          |
| Admin  | http://localhost:3001          |
| API    | http://localhost:4000/api      |
| Docs   | http://localhost:4000/api/docs |
| Worker | no URL, runs queue jobs        |

## Docs

Everything else is in [docs](docs/README.md): architecture, database rules,
adding a module, multi-tenancy, decisions and roadmap.
