# Naming

One thing has one word, everywhere: database, code, API, pages and docs. Check
this list before naming anything. Add a row when something new needs a name.

| Use      | For                                                        | Never                                      |
| -------- | ---------------------------------------------------------- | ------------------------------------------ |
| Tenant   | One business on the platform, with its own people and data | Company, organization, customer, workspace |
| Admin    | Someone who runs the platform                              | Super admin, superuser, staff              |
| User     | Someone's login, shared by all their tenants               | Profile, person                            |
| Member   | A user inside one tenant                                   | Employee, tenant user                      |
| Owner    | The role that can do everything in one tenant              | Tenant admin                               |
| Location | A place where a tenant works                               | Branch, office, site                       |
| Module   | A part that can be turned on or off, such as HRMS          | App, feature, product                      |
| Slug     | A tenant's short name in the address                       | Handle, code                               |

ESLint refuses "company" and "super admin" in code.

These are different things, so their words are allowed:

- **Employee** is an HRMS record, and also the name of a tenant's basic role.
- **Admin** is also the name of a role inside a tenant. Write "the Admin role"
  for that one.
- **Superuser** is the Postgres login that DB Studio uses.
