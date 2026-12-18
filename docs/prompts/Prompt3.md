Your existing workflow already includes automatic PR creation, PR merging, staging deployment and production deployment using Railway. Rather than replacing it completely, the Amazon Q prompt should improve the existing configuration and add database migration controls.

Important observations from your current file
Existing configuration	Recommended change
Pushes to all branches trigger the workflow	Restrict automation to intended branches
PRs are merged immediately after tests	Require successful PR checks and applicable approvals
phase2-dev deploys to staging	Preserve this existing behavior
Production can run after the PR merge job succeeds	Trigger production only from an approved release of main
Backend mock tests run	Add available build, smoke, API and migration checks
Railway frontend and backend deployments exist	Preserve the existing deployment commands unless correction is necessary
Staging and production use the same fallback service IDs	Remove unsafe fallbacks and verify environment-specific IDs
Database migration steps are missing	Introduce staging and production migration stages

Your current workflow's immediate merge is particularly important to address, because a successful test job alone does not establish that all required PR checks and reviews have passed.

GitHub also has special rules for workflows triggered by its GITHUB_TOKEN, which Amazon Q should account for when implementing automated PR creation.

Updated Amazon Q Prompt: Modify Existing deploy.yml

Copy the following prompt into Amazon Q Developer Chat in VS Code, with your existing deploy.yml open.

Prompt 3:
Act as a Senior DevOps Architect, GitHub Actions Expert, Railway Deployment Engineer, Database Migration Specialist, and QA Automation Architect.

## PROJECT DETAILS

Project: Efforts Engineers

Website:
https://dev.effortsengineers.in

CI/CD Platform: GitHub Actions

Deployment Platform: Railway

Existing workflow:
.github/workflows/deploy.yml

Development/Staging Branch: phase2-dev

Production Branch: main

Backend Directory:
effortsengineers-backend

Frontend Directory:
effortsengineers-frontend

Existing Node.js Version:
24.13.0

## OBJECTIVE

Review and enhance the EXISTING deploy.yml workflow.

Do not replace the complete workflow unnecessarily.

Preserve existing working configurations while implementing:

1. Conditional PR creation.
2. Conditional PR merging into main.
3. Automated test verification.
4. Staging database schema migrations.
5. Staging frontend and backend deployments.
6. Staging smoke and API testing.
7. Production deployment approval.
8. Production database migrations.
9. Production application deployments.
10. Deployment status reporting.
11. Failure handling and recovery.

## PHASE 1: ANALYZE EXISTING DEPLOY.YML

Read the complete existing workflow.

Identify existing jobs:

- test
- pr-and-merge
- deploy-staging
- deploy-production

Review existing:

- Branch triggers
- Permissions
- Concurrency configuration
- GitHub CLI commands
- Railway CLI commands
- Service IDs
- Environment secrets
- Job conditions
- Branch deletion behavior

Identify incorrect configurations, redundant conditions, security risks, and possible deployment failures.

Pay particular attention to the existing production deployment condition.

Explain whether a feature-branch workflow can trigger a production deployment before the corresponding main-branch release has completed all checks.

Do not modify the file until the analysis is complete.

## PHASE 2: CONDITIONAL PR CREATION

Modify PR creation logic.

Requirements:

1. Run automated checks when changes are pushed to phase2-dev.
2. Do not create a PR for main.
3. Create a PR only if the source branch contains changes not already incorporated into main.
4. Check whether an open PR already exists.
5. If a PR exists, reuse it rather than creating a duplicate.
6. Create a PR targeting main when necessary.
7. Use meaningful PR titles and descriptions.
8. Include test execution results in the PR description where possible.
9. Prevent duplicate processing.
10. Handle deleted or renamed branches safely.

Preserve phase2-dev unless a separate, approved branch-management policy specifies otherwise.

Do not automatically delete development branches.

## PHASE 3: CONDITIONAL PR MERGE

Replace the immediate PR merge behavior with a protected conditional merge mechanism.

Merge should be permitted only after:

1. Required CI checks pass.
2. Backend tests pass.
3. Frontend build succeeds.
4. Available automated smoke tests pass.
5. Available API tests pass.
6. Required security checks pass.
7. Required reviews are approved.
8. Branch protection requirements are satisfied.
9. No merge conflicts remain.

Use GitHub's supported auto-merge mechanism where appropriate.

Do not bypass GitHub branch protection.

Do not automatically approve PRs.

If any required condition fails:

- Keep the PR open.
- Record the failure.
- Preserve the source branch.
- Prevent production deployment.

Analyze how GITHUB_TOKEN-generated events affect subsequent workflows.

Recommend a safe solution if automatic PR checks require a GitHub App token or additional workflow configuration.

Do not introduce unnecessary privileged credentials.

## PHASE 4: STAGING DATABASE MIGRATION

Before deploying the staging application:

1. Identify the database engine.
2. Identify the ORM or migration framework.
3. Locate existing database schema files.
4. Locate existing migration files.
5. Identify pending migrations.
6. Verify the configured staging database connection.
7. Verify that the staging connection does not point to production.
8. Check migration history and schema drift.
9. Verify database backup and recovery readiness.
10. Determine the migration command supported by the project.

Create a dedicated staging database migration job.

Run only approved, pending migrations.

Prevent concurrent database migrations.

Do not recreate the database.

Do not delete existing data.

Do not execute destructive migrations automatically.

If migrations fail, stop the staging deployment.

Prepare database migration documentation and a verification checklist.

## PHASE 5: STAGING DEPLOYMENT

Preserve the current Railway deployment approach.

Existing deployment directories:

- effortsengineers-frontend
- effortsengineers-backend

Existing GitHub environment:

staging

Use the existing Railway token configuration.

Use the existing variable names:

RAILWAY_BACKEND_SERVICE_ID

RAILWAY_FRONTEND_SERVICE_ID

Remove hardcoded fallback service IDs only after identifying their intended environments and replacing them with verified environment-specific configuration.

Do not invent Railway service IDs.

Verify the Railway project and environment before deploying.

Recommended deployment sequence:

1. Backend tests.
2. Migration validation.
3. Staging database migration.
4. Staging backend deployment.
5. Backend health verification.
6. Staging frontend deployment.
7. Frontend health verification.
8. Automated smoke tests.
9. API tests.
10. Deployment reporting.

Keep the existing Railway CLI deployment mechanism where valid.

Reuse the existing path-as-root configuration.

Investigate and correct any Railway environment-selection issues.

Ensure staging deployments use staging resources only.

## PHASE 6: STAGING QA AUTOMATION

After staging deployment, execute the available automation test suites.

Identify the existing framework and test scripts.

Run relevant:

- Smoke tests
- API tests
- Integration tests
- Critical regression tests

Use the configured staging URL.

Collect:

- Pass
- Fail
- Not Executed
- Error messages
- Execution timestamps
- Test reports
- Screenshots
- Available traces

Upload available reports as GitHub Actions artifacts.

Do not report unexecuted tests as passed.

Prevent production promotion if mandatory staging tests fail.

## PHASE 7: PRODUCTION DEPLOYMENT

Production deployment must not run merely because the pr-and-merge job succeeded.

Production must use the approved main branch revision.

Implement a controlled production process.

Requirements:

1. Trigger from an approved main release or manual production promotion.
2. Verify that the same revision passed required staging checks.
3. Require authorized production approval.
4. Verify production credentials and environment configuration.
5. Confirm database backup readiness.
6. Validate pending production migrations.
7. Apply approved migrations safely.
8. Verify migration completion.
9. Deploy the production backend.
10. Verify backend health.
11. Deploy the production frontend.
12. Verify frontend health.
13. Run production smoke tests.
14. Publish deployment results.

Use:

environment: production

Keep production secrets separate from staging secrets.

Do not expose secrets in logs.

Never deploy an unreviewed feature-branch revision directly to production.

If production approval is unavailable under the repository plan, implement a safe manual-release alternative and document the limitation.

## PHASE 8: DATABASE MIGRATION SAFETY

Implement independent staging and production migration controls.

Requirements:

- Use the actual migration framework.
- Track migration history.
- Apply migrations only once.
- Prevent concurrent migrations.
- Check schema compatibility.
- Preserve existing data.
- Validate migration success.
- Log migration identifiers and outcomes without exposing credentials.
- Stop deployment on migration failure.
- Document backup restoration and forward-recovery procedures.
- Do not assume schema rollback is safe.

Production migrations must have an additional approval gate.

Investigate whether Railway migration execution should occur through the application service configuration, a release command, or a dedicated CI migration job.

Choose the method supported by the actual application and Railway configuration.

## PHASE 9: SECURITY AND FAILURE HANDLING

Review:

1. GitHub Actions token permissions.
2. Workflow event triggers.
3. PR automation permissions.
4. Environment secrets.
5. Railway token scope.
6. Service IDs.
7. Branch protection.
8. Job dependencies.
9. Workflow concurrency.
10. Command injection risks.

Ensure untrusted PR code cannot access staging or production secrets.

Avoid using pull_request_target to execute untrusted PR code.

Implement:

- Fail-fast conditions.
- Meaningful error reporting.
- Deployment notifications where supported.
- Safe concurrency controls.
- Migration failure handling.
- Deployment verification.
- Recovery documentation.

## PHASE 10: REQUIRED DELIVERABLES

Update the existing:

.github/workflows/deploy.yml

Create additional workflow files only when technically justified.

Also prepare:

1. docs/deployment/staging-deployment.md
2. docs/deployment/production-deployment.md
3. docs/database/migration-procedure.md
4. docs/database/rollback-procedure.md
5. docs/deployment/github-configuration-checklist.md

Provide a change summary containing:

- Existing behavior
- Identified risks
- Proposed modifications
- Modified files
- New workflow conditions
- Database migration commands
- Required GitHub secrets
- Required GitHub variables
- Required repository settings
- Required Railway configuration
- Manual configuration steps

## PHASE 11: VALIDATION

Validate:

1. YAML syntax.
2. GitHub Actions workflow structure.
3. Job dependencies.
4. Conditional expressions.
5. PR creation logic.
6. Auto-merge behavior.
7. Branch protection compatibility.
8. Railway CLI syntax.
9. Staging environment selection.
10. Production environment selection.
11. Database migration commands.
12. Failure conditions.
13. Security permissions.
14. Deployment sequencing.

Use static validation and safe checks where possible.

Do not execute live deployments or database migrations during validation.

## FINAL REQUIREMENTS

Preserve all existing functionality that is valid and secure.

Do not invent database migration commands, credentials, service IDs, or configuration values.

Do not replace working Railway commands without a technical reason.

Do not create, merge, or close actual PRs without authorization.

Do not push changes to GitHub.

Do not modify staging or production databases without authorization.

First explain the proposed changes.

Then update deploy.yml locally and generate the supporting documentation.

Finally, provide a detailed summary of the changes and a step-by-step checklist for safely enabling the updated workflow in GitHub and Railway.
