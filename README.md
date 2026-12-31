# Ops Platform

Project setup only. Every endpoint, page and database function here is a dummy.

## Start

Needs Node 24, pnpm and Docker.

```bash
nvm use
pnpm install
cp .env.example .env   # first time only, then change the passwords
pnpm infra:up          # Postgres and Redis
pnpm db:migrate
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
adding a module, planned multi-tenancy, decisions and roadmap.
