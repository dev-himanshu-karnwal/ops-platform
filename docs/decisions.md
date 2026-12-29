# Decisions

Add a row when you make a choice that is hard to undo. Don't rewrite old rows;
add a new one that replaces them.

| #   | Decision                                 | Why                                                           | Cost                                                      |
| --- | ---------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Start fresh, keep `crm-2.0` as reference | The old code has no tenancy or tests                          | Features must be rebuilt                                  |
| 2   | Modular monolith, not microservices      | Much simpler to run, and can still be split                   | Boundaries need discipline                                |
| 3   | MySQL with stored procedures, no ORM     | Full control of SQL, and the app needs no table access        | More SQL to write; routines need tests against real MySQL |
| 4   | Business rules stay in NestJS            | Easier to test and to split into services                     | Some work needs both a procedure and a service            |
| 5   | One MySQL schema per module              | Clear ownership, and a module can move to another server      | No joins across modules                                   |
| 6   | Shared Zod contracts                     | The API and web apps can't drift apart unnoticed              | One more package to update                                |
| 7   | Web apps forward `/api` to the backend   | One address for the browser, so no cross-site cookie problems | `API_URL` is fixed at build time                          |
| 8   | Separate super admin app                 | Different users, risk and release schedule                    | Another app to deploy                                     |
| 9   | Redis with BullMQ for background jobs    | Handles retries and scheduling                                | Redis must keep its data and not evict keys               |
