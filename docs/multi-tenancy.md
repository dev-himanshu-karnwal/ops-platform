# Multi-tenancy

> **Planned. None of this is built yet.** Agree on it before the first real
> table, because it affects every key.

One tenant is one company. All companies share the same schemas, and every row
belongs to a tenant.

## Rules

1. Every tenant table has a `tenant_id`, and it comes first in the primary key,
   unique keys and most indexes.
2. Foreign keys include `tenant_id`, so a row can't point at another company's
   data.
3. Every tenant procedure takes `p_tenant_id` as its first parameter and filters
   on it.
4. The API takes the tenant from the logged-in session, never from the request
   body or URL.
5. Queue jobs, cache keys and file paths carry the tenant ID.
6. Super admin procedures that cross tenants are kept separate and audited.

MySQL has no built-in row-level security. Blocking direct table access removes
the easy mistakes, but a procedure that forgets its filter would still leak
data. Two checks should cover that:

- a CI check that every tenant procedure takes `p_tenant_id`
- tests that create two companies and prove neither can read the other's data

## Users

One person has one login and can belong to several companies. Roles belong to the
membership, not to the person.

## Settings per company

Timezone, ID formats, policies, roles and enabled modules are data, never
constants in code. Store times in UTC and convert them using the company's
timezone.
