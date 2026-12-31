# Splitting later

Split only for a clear reason, such as different scaling needs or a separate
team. Each split adds deployment and monitoring work.

## A new web app

`apps/admin` is already a separate app and can go on its own subdomain. For
another one, such as a standalone CRM app:

1. Copy `apps/admin` to `apps/<name>` and give it a new name and port.
2. Reuse `@ops/ui` and `@ops/api-client`.
3. Set `API_URL` when building it.
4. Add it to the `dev` script in the root `package.json`.

Each app forwards `/api` itself, so the browser only talks to one address.

## A module as its own service

1. Create `apps/<module>-api` that imports only that module.
2. Route `/api/<module>` to it at the proxy or load balancer.
3. Remove the module from `apps/api`.
4. Move its schema to another Postgres server if needed. This works only if no
   query crosses schemas. Drop its foreign keys to `platform` first, and copy
   `platform.current_tenant_id()` to the new server.
5. Replace any in-process calls to it with HTTP calls or events.

## Before the first split

These are not built yet and are needed first:

- login that works across services and subdomains
- events saved in the same transaction as the data, so none are lost
- request IDs and central logs
