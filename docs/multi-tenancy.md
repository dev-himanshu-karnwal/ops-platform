# Multi-tenancy

One tenant is one company. All companies share the same tables. Every tenant row
has a `tenant_id`, and Postgres itself hides other companies' rows.

## Built

- `Database.callAsTenant()`, which sets the tenant for one transaction
- Migrations refuse a `tenant_id` table without forced row-level security

See [Database](database.md) for how to write a tenant table.

## The limit

Postgres trusts the tenant ID the API gives it. If the API passes the wrong one,
row-level security will show the wrong company's data. So:

1. Take the tenant from the logged-in session, never from the request body or
   URL alone.
2. Check that the user is a member of that company.
3. Set it in one shared place, not in each controller.

## Planned

- **First tenant table:** it brings back `platform.current_tenant_id()` and the
  tests that one company can't read or write another's rows.
- **Login and membership:** one person has one login and can belong to several
  companies. Roles belong to the membership, not to the person.
- **Finding a user's companies:** this happens before a tenant is chosen, so
  memberships need a second policy based on the logged-in user.
- **Foreign keys** between tenant tables include `tenant_id`. Postgres skips
  row-level security when it checks them, so the key itself must prevent links
  to another company.
- **Jobs, cache keys and file paths** carry the tenant ID.
- **Super admin** functions that cross companies use a separate, audited login.
- **Settings per company:** timezone, ID formats, policies and enabled modules
  are data, never constants. Store times in UTC.
