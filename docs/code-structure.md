# Code structure

One file has one purpose. If you need "and" to say what a file does, split it.

## Folders

Group by feature first, then by kind of file. This is the admin part of
`modules/platform/src`:

```text
common/               Used by more than one feature in this module
  attempts/           Limits on repeated tries
  passwords/          Password hashing
  validation/         Request body checks
admin/
  activity/           The activity log
  admins/             The accounts, and turning them on or off
  auth/               Log in and log out
  account/            My account
  sessions/           Sessions, their cookie and the login guard
  tenants/            Tenants, their modules and their status
  admin-panel.module.ts
testing/              Helpers for tests, never part of the build
```

## Kinds of files

| File                | Its only job                                              | Must not                            |
| ------------------- | --------------------------------------------------------- | ----------------------------------- |
| `*.controller.ts`   | Turn a request into one service call, and back            | Hold rules, or call the database    |
| `*.service.ts`      | The rules of one use case                                 | Know about cookies, requests or SQL |
| `*.repository.ts`   | Call the database functions and name the fields           | Make decisions                      |
| `*.guard.ts`        | Decide whether a request may continue                     | Do the work itself                  |
| `*.module.ts`       | Connect the files of one feature                          | Hold logic                          |
| `contracts/<topic>` | The shape of one request or answer, shared with the pages | Import backend code                 |
| `*.test.ts`         | Tests for the feature it sits next to                     | Leave data in the database          |

An `index.ts` only exports. It holds no code.

## SOLID here

- **Single responsibility:** one class per file, checked by ESLint. Split a
  controller by resource: `AccountController` and `SessionsController`, not one
  `MeController`.
- **Open/closed:** add a feature as a new folder and module. Existing features
  shouldn't need changes.
- **Liskov substitution:** anything that replaces a class keeps its promises. The
  tests rely on this when they replace the database.
- **Interface segregation:** keep public methods few. A module exports only what
  another feature uses.
- **Dependency inversion:** rules don't import outside tools. Services ask for
  `PasswordHasher` and `AttemptStore`. Only their modules name Argon2 and Redis.

Add an abstract class for an outside tool, or when there are two versions. Don't
add one for every service: a repository already hides the database.

## Load only what the page shows

- **One item:** its own endpoint, such as `GET /admin/tenants/:slug`. Never load
  a list to pick one item from it.
- **A list:** one page at a time. Postgres filters, sorts and counts, not the
  browser. Each row has only the fields the list shows.
- **A number:** count it in Postgres, as `GET /admin/tenant-counts` does.
- **After a change:** reload what is on screen, not everything.

A list may come whole only if it always stays short, such as the admins or one
person's sessions.
