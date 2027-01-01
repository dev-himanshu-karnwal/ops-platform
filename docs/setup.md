# Setup

From cloning the repo to a running project on your computer.

## 1. Install the tools

| Tool                                                       | Check it with   |
| ---------------------------------------------------------- | --------------- |
| Git                                                        | `git --version` |
| Node 24, easiest with [nvm](https://github.com/nvm-sh/nvm) | `node -v`       |
| [Docker Desktop](https://www.docker.com/), running         | `docker info`   |

You don't need to install Postgres or Redis. Docker runs them.

On Windows, use WSL 2 and run every command inside it.

## 2. Clone the repo

```bash
git clone https://github.com/dev-himanshu-karnwal/ops-platform.git
cd ops-platform
```

## 3. Switch to the right Node and pnpm

```bash
nvm install
corepack enable
```

`nvm install` reads the version from `.nvmrc`. Corepack comes with Node 24 and
downloads the pnpm version this project uses; say yes if it asks.

## 4. Install packages

```bash
pnpm install
```

## 5. Create your `.env`

```bash
cp .env.example .env
```

Then replace every `change-me` with a random password:

```bash
node -e "const fs=require('fs');fs.writeFileSync('.env',fs.readFileSync('.env','utf8').replace(/change-me/g,()=>require('crypto').randomBytes(16).toString('hex')))"
```

Do this before the next step, because the database logins are created from these
values the first time it starts. Never commit `.env`.

## 6. Start Postgres and Redis

```bash
pnpm infra:up
```

It returns once both are ready.

## 7. Create the database tables and functions

```bash
pnpm db:migrate
```

You should see one line per module, such as `platform: 1 migration(s), 18 function(s)`.

## 8. Create your super admin login

```bash
pnpm admin:create
```

It asks for a name, email and password. The password needs at least 12
characters and stays hidden while you type.

## 9. Start the apps

```bash
pnpm dev
```

This runs the API, worker, web and admin apps together. Press Ctrl+C to stop
them.

## 10. Check that it works

- http://localhost:3000 shows `ok`, `up` and `up`.
- http://localhost:3001 asks you to log in, then shows the super admin dashboard.
  Login and My account are real. The other pages have dummy data for now.
- **Send test job** on the web page makes the worker print
  `Hello from the API` in your terminal.

With the database running, `pnpm test` should pass too.

## Every day after that

```bash
nvm use
pnpm infra:up
pnpm dev
```

After pulling new code, run `pnpm install` and `pnpm db:migrate` first. Also
check `.env.example` for new variables.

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

| Command             | What it does                                              |
| ------------------- | --------------------------------------------------------- |
| `pnpm dev`          | Runs all four apps and reloads on change                  |
| `pnpm infra:up`     | Starts Postgres and Redis                                 |
| `pnpm infra:down`   | Stops them and keeps the data                             |
| `pnpm db:migrate`   | Applies migrations and updates functions                  |
| `pnpm db:roles`     | Creates database logins that were added later             |
| `pnpm admin:create` | Creates a super admin login                               |
| `pnpm studio`       | Starts [DB Studio](db-studio.md) on http://localhost:3002 |
| `pnpm build`        | Builds everything                                         |
| `pnpm typecheck`    | Checks types (builds first)                               |
| `pnpm test`         | Runs tests                                                |
| `pnpm lint`         | Runs ESLint, including the module boundaries              |
| `pnpm format`       | Formats all files                                         |

`pnpm test` needs the database and Redis running, and the database migrated.

## Environment variables

All apps read the `.env` in the project root. Real environment variables win
over the file. Backend values are validated in `packages/config`.

| Variable                                     | Notes                                                                            |
| -------------------------------------------- | -------------------------------------------------------------------------------- |
| `API_PORT`                                   | Port the API listens on                                                          |
| `API_URL`                                    | Where the web apps send `/api` calls. Fixed at build time                        |
| `WEB_ORIGINS`                                | Origins allowed by CORS, separated by commas                                     |
| `ADMIN_ORIGIN`                               | Address of the admin app. Super admin changes from any other address are refused |
| `COOKIE_SECURE`                              | On by default, so login needs HTTPS. `false` is for local use only               |
| `DB_HOST`, `DB_PORT`, `DB_NAME`              |                                                                                  |
| `DB_TLS`                                     | On by default. `false` is for local use only                                     |
| `DB_SUPERUSER_PASSWORD`                      | Used by Docker for first-time setup, and by DB Studio                            |
| `DB_OWNER_USER`, `DB_OWNER_PASSWORD`         | Used by `pnpm db:migrate` only. Never give them to a running app                 |
| `DB_APP_USER`, `DB_APP_PASSWORD`             | The restricted login the API uses                                                |
| `DB_ADMIN_USER`, `DB_ADMIN_PASSWORD`         | Runs the super admin functions only                                              |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` |                                                                                  |

## Common problems

- **Unsupported engine, or `node -v` isn't 24:** run `nvm use`. Each new terminal
  starts with your default Node version.
- **Password authentication failed after changing `.env`:** the logins are only
  created when the Postgres volume is new. Change the password inside Postgres,
  or recreate the volume if you can lose the local data.
- **`The admin login is missing`:** your database is older than that login. Add
  `DB_ADMIN_USER` and `DB_ADMIN_PASSWORD` to `.env`, then run `pnpm infra:up`,
  `pnpm db:roles` and `pnpm db:migrate`.
- **`This must come from the admin panel`:** `ADMIN_ORIGIN` must be exactly the
  address you open the panel on. `localhost` and `127.0.0.1` are different.
- **Login works but the panel sends you back to the login page:** without HTTPS,
  `COOKIE_SECURE` must be `false`.
- **`function ... does not exist`:** run `pnpm db:migrate`. If it still fails,
  check the number and types of the parameters.
- **Port already in use:** stop the other program. For Postgres, Redis or the API,
  you can change the port in `.env` instead. If you change `API_PORT`, change
  `API_URL` too.
- **pnpm reports ignored build scripts:** a new dependency wants to run code on
  install. Review it, then set it to `true` or `false` under `allowBuilds` in
  `pnpm-workspace.yaml`.
