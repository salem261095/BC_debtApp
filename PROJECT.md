# Debt Ledger

## Initial assessment

The workspace contains the authoritative schema-only dump, `u364264352_cdms_db.sql`, and the proposed workflows in `reverse-engi.md`. No legacy application source was found in this workspace. The adjacent Bglani app is the technical reference.

## Architecture

- Mobile uses Expo 58, React Native 0.88, Expo Router, and strict TypeScript. A launch screen is implemented.
- A separate Node 24 TypeScript JSON API is intended for the VPS. Its current routes are `GET /healthz` for liveness and `GET /readyz` for database connectivity. Use validated input and parameterized SQL.
- MariaDB is the target for direct legacy SQL import. Preserve `app_settings`, `audit_logs`, `clients`, `transactions`, and `users`, including their columns, historical IDs, relationships, constraints, enum values, and text. Store amounts as `BIGINT UNSIGNED` and use decimal strings at the API boundary.

## Features and roadmap

| Task | Status |
| --- | --- |
| DEBT-002 · Historical import | Partially complete. The schema and synthetic checks passed on MySQL 8.4. A MariaDB rehearsal with the historical export is pending. Continue development and testing with synthetic data. |
| DEBT-003 · Domain analysis | Reviewed. The [domain and architecture report](reverse-engi.md#debt-003--database-evidence-and-business-domain) records database evidence, inferred workflows, and candidate role permissions. |
| DEBT-004 · Mobile architecture | Conditionally approved. The Clients, Ledger, and More tabs are approved, with Clients as the default. The [screen inventory](reverse-engi.md#screen-inventory) records the remaining proposal. |
| DEBT-005 · Development database | SQLite is the synthetic-data development backend. MariaDB is reserved for final integration, historical import, and production. |

After architecture approval, the planned sequence is sign-in and role enforcement, clients and ledger, settings and audit, then VPS release.

## Local database

From the workspace root, run:

```powershell
Set-Location server
$env:DB_DRIVER = 'sqlite'
$env:SQLITE_SEED = '1'
npm.cmd run build
npm.cmd start
```

The API uses Node 24's built-in SQLite. `SQLITE_PATH` can point to a scratch file. It defaults to `bc-debt-dev.sqlite` in the system temp directory. `SQLITE_SEED=1` loads repeatable synthetic fixtures into a SQLite development file. Omit it when fixtures are unnecessary. The [SQLite schema](server/db/schema.sqlite.sql) is separate from the authoritative MariaDB dump.

Set `DB_DRIVER=mariadb` with `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` for MariaDB. It remains the default when `DB_DRIVER` is absent. The API leaves MariaDB schema setup and data loading to deployment. Both drivers provide the same transaction lookup and health interface.

| Compatibility area | Development behavior |
| --- | --- |
| Amounts | SQLite uses canonical decimal `TEXT` for the full MariaDB `BIGINT UNSIGNED` range. The repository returns strings. Use exact arithmetic for future calculations. SQLite numeric coercion or SQL `SUM` on the text column can lose precision. |
| Relationships and identifiers | Foreign keys are enabled. SQLite uses bounded integer IDs, `AUTOINCREMENT`, and enum checks. Explicit IDs are supported. MariaDB remains the reference for generated ID behavior and engine-specific indexes. |
| Timestamps and strings | SQLite uses UTC text defaults and its default binary collation. MariaDB collation and timestamp handling differ. Future SQLite updates must set `updated_at` explicitly to mirror the MariaDB auto-update columns. |
| Concurrent writes | SQLite initialization holds a file-writer transaction. MariaDB uses pooled connections and engine-level locking. Rehearse production writes and concurrency on MariaDB before release. |

## Verification

The SQLite schema matches the five original table and column lists. Synthetic checks passed for repeatable seeding, Arabic text, leading zeroes, amount bounds, and foreign-key actions. The backend build, SQLite HTTP health routes, and file-persistence test passed. From `server`, run `npm.cmd run build` and `node --test test/sqlite.test.mjs` to repeat the persistence test.

The original dump previously loaded into scratch MySQL 8.4. MariaDB integration, the historical import, an installed mobile build, and VPS deployment are pending.
