# Getting started

## You need

- Node 24 (see `.nvmrc`)
- pnpm (the exact version is set in `package.json`)
- Docker

## First run

```bash
nvm use
pnpm install
cp .env.example .env
```

Change the passwords in `.env`, then:

```bash
pnpm infra:up
pnpm db:migrate
pnpm dev
```

## Addresses

| What     | Address                          |
| -------- | -------------------------------- |
| Web      | http://localhost:3000            |
| Admin    | http://localhost:3001            |
| API      | http://localhost:4000/api/health |
| API docs | http://localhost:4000/api/docs   |
| Postgres | `127.0.0.1:5433`                 |
| Redis    | `127.0.0.1:6380`                 |

## Commands

| Command           | What it does                                 |
| ----------------- | -------------------------------------------- |
| `pnpm dev`        | Runs all four apps and reloads on change     |
| `pnpm infra:up`   | Starts Postgres and Redis                    |
| `pnpm infra:down` | Stops them and keeps the data                |
| `pnpm db:migrate` | Applies migrations and re-creates routines   |
| `pnpm build`      | Builds everything                            |
| `pnpm typecheck`  | Checks types (builds first)                  |
| `pnpm test`       | Runs tests                                   |
| `pnpm lint`       | Runs ESLint, including the module boundaries |
| `pnpm format`     | Formats all files                            |

`pnpm test` needs the database running and migrated.

## Environment variables

All apps read the `.env` in the project root. Real environment variables win
over the file. Backend values are validated in `packages/config`.

| Variable                                     | Notes                                                            |
| -------------------------------------------- | ---------------------------------------------------------------- |
| `API_PORT`                                   | Port the API listens on                                          |
| `API_URL`                                    | Where the web apps send `/api` calls. Fixed at build time        |
| `WEB_ORIGINS`                                | Origins allowed by CORS, separated by commas                     |
| `DB_HOST`, `DB_PORT`, `DB_NAME`              |                                                                  |
| `DB_TLS`                                     | On by default. `false` is for local use only                     |
| `DB_SUPERUSER_PASSWORD`                      | Used by Docker for first-time setup only                         |
| `DB_OWNER_USER`, `DB_OWNER_PASSWORD`         | Used by `pnpm db:migrate` only. Never give them to a running app |
| `DB_APP_USER`, `DB_APP_PASSWORD`             | The restricted login the API uses                                |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` |                                                                  |

## Common problems

- **Password authentication failed after changing `.env`:** the logins are only
  created when the Postgres volume is new. Change the password inside Postgres,
  or recreate the volume if you can lose the local data.
- **`function ... does not exist`:** run `pnpm db:migrate`. If it still fails,
  check the number and types of the parameters.
- **Port already in use:** stop the other program. For Postgres, Redis or the API,
  you can change the port in `.env` instead. If you change `API_PORT`, change
  `API_URL` too.
- **pnpm reports ignored build scripts:** a new dependency wants to run code on
  install. Review it, then set it to `true` or `false` under `allowBuilds` in
  `pnpm-workspace.yaml`.
