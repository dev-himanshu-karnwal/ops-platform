# Ops Platform

Before writing backend code, read and follow `docs/code-structure.md`: one file
has one purpose, grouped by feature, following SOLID.

Before adding an endpoint or a page that loads data, read "Load only what the
page shows" in `docs/code-structure.md`. Never load a list to show one item, or to
count it.

Before naming anything, read `docs/naming.md`. One thing has one word everywhere:
a business on the platform is a tenant, never a company.

Update the matching doc in `docs/` in the same change as the code.
