---
name: Code Review
description: Review changes for correctness, regressions and maintainability.
alwaysApply: false
---

# Code Review

- Inspect the diff and relevant surrounding code, callers and tests.
- Prioritize correctness, security, data integrity, compatibility and concurrency.
- Identify concrete failure scenarios with file and line references.
- Classify findings P0 critical, P1 high, P2 medium, P3 low; explain impact and fix.
- Avoid speculative findings or style-only noise unless requested.
- Review only; do not edit unless asked. Report coverage gaps and checks actually run.
