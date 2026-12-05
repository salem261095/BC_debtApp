---
name: Database Migration
description: Plan safe schema and data changes for existing systems.
alwaysApply: false
---

# Database Migration

- Inspect engine/version, current schema, data volume, constraints and dependent applications.
- Identify compatibility, locking, data conversion and rollback risks.
- Prefer staged expand/backfill/validate/contract changes where appropriate.
- Define backup and restore verification, preflight checks and post-migration invariants.
- Make migration repeatability explicit; avoid unsafe blanket updates and deletes.
- Test on representative non-production data. Never run production migrations without authorization.
