---
name: Database Architecture
description: Design schemas, queries, constraints and transaction boundaries.
alwaysApply: false
---

# Database Architecture

- Determine database engine, version and existing conventions from evidence.
- Model entities, cardinality, keys, nullability, uniqueness and referential integrity.
- Choose data types and indexes based on actual queries and invariants.
- Define transactions, concurrency control, tenant isolation and deletion semantics.
- Avoid unsafe dynamic SQL; use parameterized queries.
- Inspect query plans when possible; do not assume every index improves performance.
- Output schema changes, rationale and migration/test requirements.
