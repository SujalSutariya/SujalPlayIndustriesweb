
# Sujal Play Industries — Database Documentation

## Architecture

- Database: PostgreSQL
- Database provider: Supabase
- ORM: Prisma
- Backend: Node.js and Express
- Development project: spi-website-dev
- Runtime database role: spi_runtime
- Application tables: 37

## Connection configuration

DATABASE_URL:
Used by the running backend.
Must use the restricted runtime database role.

DIRECT_URL:
Used by Prisma migration commands.
Requires privileged migration credentials.

Never commit database credentials to GitHub.

## Start backend

npm run dev

Health endpoint:

http://localhost:4000/api/health

## Database commands

npm run db:validate
Validates the Prisma schema.

npm run db:generate
Generates Prisma Client.

npm run db:status
Checks migration history.

npm run db:deploy
Applies pending migrations.

npm run db:seed
Initializes missing website content.

npm run db:verify
Verifies initial website records.

npm run db:test
Runs database reliability tests.

npm run db:check
Runs complete development database diagnostics.

## Initialization rules

- Never reset an existing business database.
- Existing seeded records must not be overwritten.
- Seed scripts are currently restricted to development.
- Preserve existing record IDs and relationships.
- Do not seed fictional products or customer information.
- Do not run seed commands automatically at every startup.

## Migration rules

- Never modify an already applied migration.
- Create a new migration for every schema change.
- Review SQL before applying migrations.
- Back up production data before significant changes.
- Test migrations in development first.
- New tables require explicit RLS and runtime permissions.

## Security rules

- The Supabase Data API is disabled.
- Application tables have Row Level Security enabled.
- Browser clients must not receive privileged credentials.
- The backend uses the spi_runtime role.
- Database owner credentials are reserved for maintenance.
- Audit logs and content revisions are append-only
  for normal runtime operations.
- Application authorization must be enforced by the backend.

## Troubleshooting

### Unexpected database runtime role

Verify that DATABASE_URL uses spi_runtime,
not the postgres owner username.

### P1001 or ENOTFOUND

Verify the connection URL structure, hostname,
project reference and database availability.

### Authentication errors

Verify the correct runtime or migration password.
Check whether the account is permitted to log in.

### Query read timeout

Check network connectivity, database load,
locks and configured timeout values.

Do not disable security restrictions to resolve errors.

### Migration failure

Inspect the actual migration error.
Do not execute migrate reset against business data.

## Recovery and backups

Before production launch:

- Configure automated database backups.
- Configure independent media backups.
- Define backup retention.
- Document database restoration.
- Test restoration in a separate environment.
- Establish secure credential recovery procedures.

Backup automation and restoration testing
are pending until production infrastructure is selected.

## Official branding

Company: Sujal Play Industries

Tagline: Khushiyon Ka Khajana

Motto: Play. Learn. Grow.

Established: 2005
