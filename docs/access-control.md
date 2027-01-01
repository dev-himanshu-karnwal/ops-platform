# Login, roles and permissions

**Status: in progress.** Only the admin and tenant tables are written. See
[Build order](#build-order).

This design decides who can log in, which tenant they are in, and what they can
see and do there.

## The parts

| Part       | Meaning                                                                              |
| ---------- | ------------------------------------------------------------------------------------ |
| User       | A person, with one email and one password                                            |
| Tenant     | One business on the platform                                                         |
| Member     | A user inside one tenant. Has roles, and may have a manager, department and location |
| Department | A group of members, such as Engineering. Optional, one per member                    |
| Location   | A place, such as Delhi or Pune. Optional, one per member                             |
| Permission | One action, such as `hrms.leave.approve`. Defined by developers, in code             |
| Role       | A named set of permissions. Each tenant has its own                                  |

One user can be a member of several tenants, with different roles in each.

## How access is decided

Permissions come only from roles. Nothing is added or denied for one person.
Each check asks three questions:

1. **What can they do?** The role lists its permissions.
2. **Whose records?** Each permission in a role is set to one of these:
   - **Own:** records about themselves
   - **Team:** themselves and everyone below them, at every level
   - **All:** everyone in the tenant
3. **Which departments and locations?** All of them, unless the role was limited
   when it was given to this person.

With several roles, each one is worked out separately and the results are added
together. Anything not allowed is refused.

Some actions aren't about a person, such as changing tenant settings. Those can
only be set to All, and a role with a limit doesn't grant them.

### Limits

A role can be limited to some departments, some locations, or both. With both, a
record must match both: "HR, limited to the Delhi location" reaches Delhi only.

Someone with no department isn't reached by a role limited to departments. The
same goes for locations. A small tenant can ignore both and never set a limit.

### End dates

A member, or one role given to a member, can have an end date. Access stops by
itself after that day, in the tenant's timezone. Use it for freelancers,
auditors, notice periods, and someone acting as manager for two months.

Owners can't have an end date, so a tenant can't lose its last Owner that way.

### Example: hiding HR's salary from the PM

```text
CEO
└── PM
    ├── HR
    └── Team lead → developers → interns
```

| Person   | Role given    | Permission in it    | Limited to       |
| -------- | ------------- | ------------------- | ---------------- |
| CEO      | Owner         | Everything: All     | No limit         |
| HR       | HR            | Approve leave: All  | No limit         |
| PM       | Manager       | Approve leave: Team | No limit         |
| PM       | Salary viewer | View salary: Team   | Engineering only |
| Everyone | Employee      | View salary: Own    | No limit         |

- The PM sees a developer's salary: below the PM, and in Engineering.
- The PM doesn't see HR's salary: below the PM, but in another department.
- The PM can still approve HR's leave, because the Manager role has no limit.
- HR can approve a developer's leave without being above them.

Keep sensitive permissions such as salary in their own role. If the Manager role
also had "View salary: Team", the PM would see HR's salary again.

## Managers

- Each member has one manager, or none.
- Being a manager gives no permissions. It only decides who is in a team.
- Loops are refused: two people can't be above each other.
- When someone changes manager, department or location, access to their records
  moves with them, including old records. The new manager sees them and the old
  one doesn't.
- Nobody can approve their own request. The one exception is a tenant's only
  active Owner: their request needs no approval, and the activity log says so.

### When someone moves, leaves or comes back

- **Moves:** their roles stay, so the page asks for a role review before saving
  a new manager, department or location.
- **Suspended:** access stops at once, even for a manager. Roles are kept for
  when they return.
- **Left:** access stops at once and their roles are removed. If they come back,
  they start with no roles.
- **A manager is suspended or leaves:** their people stay in the chart, so the
  managers above still reach them. The members page lists them until they have a
  new manager.

Project teams are separate. The Projects module will keep its own member list.

## Roles

Every new tenant starts with four:

| Role     | Starts with                                                                    |
| -------- | ------------------------------------------------------------------------------ |
| Owner    | Everything, including permissions added later. Can't be changed                |
| Admin    | Members, departments, locations, roles and settings. No salary or similar data |
| Manager  | Team permissions, such as approving leave                                      |
| Employee | Own permissions                                                                |

Tenants can change the last three, copy them, or create new ones. Roles have
no parents or levels.

When developers add a permission, it is off in every role except Owner.

### First permissions

Only the `platform` module's are needed now. Other modules add their own later.

| Permission                    | Can be set to  | Owner | Admin | Manager | Employee |
| ----------------------------- | -------------- | ----- | ----- | ------- | -------- |
| `platform.members.view`       | Own, Team, All | All   | All   | Team    | Own      |
| `platform.members.invite`     | All            | All   | All   | -       | -        |
| `platform.members.manage`     | Team, All      | All   | All   | -       | -        |
| `platform.departments.manage` | All            | All   | All   | -       | -        |
| `platform.locations.manage`   | All            | All   | All   | -       | -        |
| `platform.roles.manage`       | All            | All   | All   | -       | -        |
| `platform.settings.manage`    | All            | All   | All   | -       | -        |
| `platform.activity.view`      | All            | All   | All   | -       | -        |

## Safety rules

The API enforces these, not only the pages:

1. A tenant always has at least one active Owner.
2. Only an Owner can give or remove the Owner role, or change an Owner.
3. You can't give a role, or put a permission in a role, that reaches further
   than your own access or lasts longer than it.
4. You can't change or remove a member who has access you don't have.
5. You can't change your own roles, manager, department, location or end date.
   Owners can, within rule 1.
6. You can't move someone new into your own team, because that would show you
   their records. Another person has to do it. Owners can.
7. A role limited to departments or locations that no longer exist reaches
   nobody. It never turns into "no limit".
8. A new department or location isn't added to any existing limit.

Before saving a role or a limit, the page shows whose records the person will be
able to see.

## What happens on each request

1. Find the login session from the cookie.
2. Take the tenant from the address, such as `/acme/leave`, and check that the
   user is an active member whose end date hasn't passed. This lets someone use
   two tenants in two tabs.
3. Check that the tenant is active and has the module turned on.
4. Check the permission. An endpoint with no permission rule is refused.
5. Work out whose records the person can reach.
6. Run the database function with the tenant set, so row-level security hides
   other tenants even if the API has a bug.

Roles are read on every request, so a change works at once. The web app hides
buttons for convenience only.

**Modules stay separate.** `platform` works out which users can be reached and
passes that list to the module. HRMS never reads roles or managers itself. Its
records only keep the tenant and user they are about.

**Sensitive fields** such as salary have their own permission. The API leaves
the field out of its answer; the page doesn't just hide it.

**Background jobs** carry the tenant and the person who started them.

## Login

| Topic       | Design                                                                                  |
| ----------- | --------------------------------------------------------------------------------------- |
| Method      | Email and password. Google can be added later                                           |
| Passwords   | At least 12 characters. Stored only as an Argon2id hash                                 |
| Session     | Random ID in a secure cookie that page scripts can't read, stored in Postgres as a hash |
| Length      | Ends after 7 days unused, or 30 days in total                                           |
| Log out     | This device, or all devices                                                             |
| Wrong login | Same message for a wrong email or password. Repeated attempts are slowed                |
| Other sites | Requests that change data must come from our own address                                |
| Email       | Stored in lowercase, so one person can't have two accounts by accident                  |

Someone can be logged in to the admin panel and the web app in the same browser.
Browsers share cookies between ports of `localhost`, so the two apps must never
use the same name or read each other's cookie:

| App   | Cookie      | Sent to      | Browser storage keys |
| ----- | ----------- | ------------ | -------------------- |
| Admin | `ops_admin` | `/api/admin` | `ops-admin:...`      |
| Web   | `ops_user`  | `/api`       | `ops-web:...`        |

The admin API ignores `ops_user`. Logging out of one never logs out the other. The web app's login isn't built yet.

- **Joining:** a tenant invites an email address. The link works once and ends
  after 7 days. Someone with an account logs in to accept; a new person sets a
  password.
- **Forgot password:** the link works once and ends after 1 hour. Changing the
  password logs out every device.
- **Suspended, left or past the end date:** the person loses that tenant at
  once. Their other tenants aren't affected, and their records stay.

## Admin

Admins run the platform. They have a separate app, address, login, account table
and session. A tenant role can never lead to it, not even the Admin role.

- 2FA is off for now. Its columns exist but nothing uses them. Turn it on before
  going live, because one stolen password opens the controls for every tenant.
- Accounts are created with `pnpm admin:create` on the server.
- After 5 wrong passwords for one email from one address, that address waits 15
  minutes. So does an address that tries 30 logins of any kind.
- A session ends after 1 hour unused, or 12 hours in total.
- They create tenants, suspend them, turn modules on or off, and invite the
  first Owner.
- They can't see tenant data by default. To help a tenant they open read-only
  access with a written reason. It ends after 1 hour, and the tenant sees it in
  its activity log.

## Activity log

Records who did what, to whom, when, and the values before and after. It covers
logins, invitations, members, managers, departments, locations, roles, end dates
and admin access. Nobody can edit it, and it never holds passwords or
login links.

## Database

All in the `platform` schema. Every table with a tenant has forced row-level
security.

| Table                     | Holds                                                                | Per tenant |
| ------------------------- | -------------------------------------------------------------------- | ---------- |
| `users`                   | Name, email, password hash, active                                   | No         |
| `sessions`                | User, hashed ID, last used, end time                                 | No         |
| `password_resets`         | User, hashed link, end time                                          | No         |
| `tenants`                 | Name, slug, timezone, modules, suspension                            | No         |
| `departments`             | Name                                                                 | Yes        |
| `locations`               | Name                                                                 | Yes        |
| `members`                 | User, manager, department, location, status, end date                | Yes        |
| `roles`                   | Name, whether it is the Owner role                                   | Yes        |
| `role_permissions`        | Role, permission, and Own, Team or All                               | Yes        |
| `member_roles`            | Member, role, end date, whether departments or locations are limited | Yes        |
| `member_role_departments` | The departments it is limited to                                     | Yes        |
| `member_role_locations`   | The locations it is limited to                                       | Yes        |
| `invitations`             | The new member's details and roles, hashed link, end time            | Yes        |
| `activity_log`            | The events above                                                     | Yes        |
| `admins`                  | Admin accounts and 2FA                                               | No         |
| `admin_sessions`          | Admin sessions                                                       | No         |
| `support_access`          | Who opened which tenant, why, until when                             | No         |
| `admin_activity_log`      | Admin actions                                                        | No         |

- Links between tenant tables include the tenant, so a role can't be given to
  another tenant's member.
- Permissions aren't a table. The list lives in code, and unknown names are
  refused.
- `members` needs a second row-level security policy, so a user can find their
  tenants before choosing one.
- `users` has no tenant, so its functions only return people from the current
  tenant.
- Admin functions use their own database login, which the tenant API
  doesn't have.

## Pages

| App   | Pages                                                                         |
| ----- | ----------------------------------------------------------------------------- |
| Web   | Log in, forgot password, accept invitation, choose tenant, my account         |
| Web   | Settings: members, departments, locations, roles and their grid, activity log |
| Admin | Log in, tenants, tenant details and modules, support access, activity         |

## Build order

Each step works and is tested before the next.

1. Admin login and tenants. **Done**, except inviting admins:
   they are added with `pnpm admin:create`
2. Members, sessions and login for members, and inviting the first Owner
3. Departments, locations, managers, roles, end dates and the permission check
4. Password reset and settings pages
5. Support access

### Tests that must pass

- One tenant can't read or change another's data, even when given its IDs.
- The CEO, PM and HR example above gives exactly those results.
- Every safety rule is refused when called straight through the API.
- Two Owners removed at the same moment still leave one.
- A removed role, a suspended member or a passed end date stops access on the
  next request.
- A role limited to a department and a location reaches only people in both.
- A tenant with no departments, locations or managers works normally.
- Someone who left and came back has no roles.
- After a change of manager, the old one can't open that person's old records.
- Every endpoint has a permission rule or is marked public.

## Left out for now

- **Later, in their own modules:** project teams, approval steps and stand-ins,
  rules per country, confidential complaints, and a login for clients.
- **Not planned yet:** Google and other single sign-on, 2FA for members,
  public sign-up, departments inside departments, a member in two departments,
  groups of locations, and one view across several tenants.

## To decide

1. **Email service:** invitations and password resets need one. Until it is
   chosen, links are printed in the local terminal.
2. **Owners and salary:** an Owner sees everything, including every salary. If a
   tenant needs an Owner who can't, that needs a different design.
