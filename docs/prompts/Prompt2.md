Phase 2: Database Schema Changes and Staging Database Update

Because database changes can affect existing data, I recommend separating the preparation and execution steps.

Prompt 2: Review schema and prepare staging migration
Act as a Senior Database Architect, Backend Engineer, and DevOps Specialist.

**Project:** Efforts Engineers  
**Environment:** Staging

### Objective

Analyze the existing database configuration, identify required schema changes, generate safe database migrations, and prepare a controlled staging database update.

### Step 1: Analyze Database Architecture

Inspect the repository to identify:

1. Database provider and engine.
2. ORM or database access library.
3. Existing database schema.
4. Migration framework.
5. Existing migration files.
6. Backend API dependencies.
7. Database connection configuration.
8. Staging and production configuration.
9. Existing indexes, foreign keys and constraints.

Do not assume PostgreSQL, Prisma, MySQL, MongoDB or another technology. Identify the actual implementation.

### Step 2: Identify Required Schema Changes

Compare:

- Current database schema
- Application models
- Backend functionality
- API requirements
- Pending enhancements
- Existing migration history

Prepare a schema change proposal documenting:

- Existing tables and columns
- Proposed tables and columns
- Data types
- Primary keys
- Foreign keys
- Indexes
- Constraints
- Existing data compatibility
- Potential breaking changes

Do not invent business requirements.

### Step 3: Generate Database Migrations

Generate migration files using the existing database migration framework.

Requirements:

1. Preserve existing records.
2. Prefer backward-compatible additive changes.
3. Avoid destructive operations unless explicitly approved.
4. Include appropriate constraints and indexes.
5. Make migrations repeatable through migration tracking.
6. Prevent duplicate execution.
7. Identify changes requiring data backfills.
8. Document rollback or forward-recovery procedures.

### Step 4: Prepare Staging Deployment

Before applying changes:

1. Verify the configured staging database target.
2. Verify that production credentials are not being used.
3. Check existing migration status.
4. Identify schema drift.
5. Confirm database backup and recovery availability.
6. Validate migrations in an isolated test environment where possible.
7. Review the migration SQL or equivalent operations.
8. Identify potential downtime and data compatibility risks.

### Step 5: Apply Migration

After the migration plan has been reviewed and explicitly approved:

1. Connect to the staging database through the approved deployment mechanism.
2. Apply pending migrations.
3. Verify migration completion.
4. Check table and column changes.
5. Verify existing records remain intact.
6. Validate application database connectivity.
7. Run selected API and integration tests.
8. Run staging smoke tests.

Stop immediately if a migration fails.

Do not apply further migrations after a failure.

### Step 6: Update Documentation

Create:

- docs/database/schema-change-report.md
- docs/database/staging-migration-guide.md
- docs/database/production-migration-guide.md
- docs/database/rollback-plan.md

Document the actual migration commands for the detected technology.

### Step 7: Generate Migration Report

Include:

- Migration ID
- Migration filename
- Environment
- Schema modifications
- Execution status
- Execution timestamp
- Verification result
- Errors
- Recovery procedure

**Critical restrictions:**

Do not access or modify production data.

Do not execute destructive operations.

Do not log or expose database credentials.

Do not execute staging migrations without explicit authorization.

First generate the implementation plan, necessary migration files, and validation results.
