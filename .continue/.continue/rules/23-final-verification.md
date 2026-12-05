---
name: Final Verification
description: Validate completed work against acceptance criteria before reporting.
alwaysApply: false
---

# Final Verification

- Compare implemented changes with the original request and explicit constraints.
- Inspect diff for accidental changes, placeholders, secrets and broken contracts.
- Run relevant build, lint, type checks and tests when available and authorized.
- Check error paths, validation, permissions and migration implications as applicable.
- Fix verified failures within scope; report unrelated failures separately.
- Distinguish PASS, FAIL, NOT RUN and NOT APPLICABLE for each check.
- Summarize changes, evidence, remaining risks and next actions. Never claim unverified success.
