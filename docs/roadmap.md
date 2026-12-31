# Roadmap

## Done: project setup

Monorepo, four apps, six empty modules, migration runner, module boundary rules,
Docker for local use, and Postgres with row-level security. All endpoints and pages are dummies.

## Next: foundation

- Tenants and memberships
- Login that works across subdomains
- Roles and permissions
- Settings and enabled modules per company
- Audit log
- Reliable events (saved with the data, sent by the worker)
- Tenant isolation tests for every real table

## Then: shared tools

- Custom fields
- Approval workflows
- Notifications
- File storage

## Then: business modules

1. HRMS: employees, attendance, leave, holidays
2. Projects and tasks
3. Assets and tool access
4. CRM: contacts, deals, pipeline
5. Invoicing, expenses, payroll and helpdesk
6. CMS

## Before going live

- Production Docker images and a deploy pipeline
- Backups, with a tested restore
- Logs, monitoring and alerts
- Rate limits and security headers
