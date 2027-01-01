# DB Studio

A small database workbench in the browser, for local use only. It replaces tools
such as DBeaver for everyday work.

```bash
pnpm infra:up
pnpm studio
```

Open http://localhost:3002. It's made for a laptop or desktop.

## What it does

- **Run SQL:** the selected text or the statement at the cursor with
  `Cmd/Ctrl + Enter`, or the whole script with `Cmd/Ctrl + Shift + Enter`.
  **Stop** cancels a running query.
- **Query tabs:** `+` opens a new one. Each tab keeps its own text and results,
  and its query keeps running while you use another tab. The text is still there
  after a refresh; the results aren't.
- **Browse:** choose a schema at the top of the sidebar. Its tables, views and
  functions are in folders you can open and close. Each table opens in its own
  tab, and so does each function, in the SQL editor.
- **Edit rows:** double-click a cell, add a row, or select rows and delete them.
  Editing and deleting need a primary key.
- **Back up and restore:** in the **Backups** tab.
- **History and CSV:** the last 100 runs are kept in your browser. Results export
  to CSV, limited to the rows on screen.

## Fit it to your screen

Drag the line beside the sidebar, the line under the SQL editor, or the edge of
any column. Double-click a line to reset it, or a column edge to fit its content.
Your browser remembers the panel sizes, and the column widths of each table.

The button at the bottom left hides the sidebar.

## Run as

| Login     | Use it to                                                          |
| --------- | ------------------------------------------------------------------ |
| Owner     | Do everyday work. Row-level security applies                       |
| App       | Check what the API is allowed to do                                |
| Superuser | See every company's rows. Don't create tables or functions with it |

With a tenant ID filled in, you see what that company sees. Without one, tenant
tables look empty to the owner.

## Good to know

- Each statement is saved as it runs, and a script stops at the first error. To
  save all or nothing, run `BEGIN` and `COMMIT` together in one script. A
  transaction left open is undone when the run ends.
- It asks before `DROP`, `TRUNCATE`, and `UPDATE` or `DELETE` without a `WHERE`.
  This catches common slips, not every risky query.
- Change tables and functions in [migration files](database.md), not here.
  Otherwise your database will differ from everyone else's.

## Backups

Files go to `backups/`, which Git ignores. They contain real data, so don't share
them. File names use UTC time.

A restore replaces the whole database. It first saves a `before-restore` backup,
then loads the chosen file into a new database and swaps it in only if that
worked. Running apps lose their connection for a moment and then reconnect.

## Safety

It connects straight to Postgres, not through the API. To keep that safe it:

- only accepts connections from your own computer
- refuses requests from other websites open in your browser
- won't start if `DB_HOST` isn't local

There is no login screen, so never deploy it.
