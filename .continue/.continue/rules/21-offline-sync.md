---
name: Offline Sync Engineering
description: Design reliable mobile and distributed data synchronization.
alwaysApply: false
---

# Offline Sync Engineering

- Define source of truth, local storage, identifiers and record versions.
- Specify bootstrap, incremental pull, push, pagination, tombstones and checkpoints.
- Make writes idempotent and retries bounded; persist pending operations durably.
- Define conflict resolution per entity and protect authorization on the server.
- Handle interrupted sync, partial failures, token expiry and clock skew.
- Test duplicate delivery, out-of-order events, reconnection and concurrent edits.
- Expose clear sync states without falsely reporting success.
