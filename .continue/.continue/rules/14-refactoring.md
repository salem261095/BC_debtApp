---
name: Refactoring
description: Improve code structure while preserving intended behavior.
alwaysApply: false
---

# Refactoring

- Establish current contracts and baseline tests before changing structure.
- Identify duplication, coupling, complexity or unclear responsibilities with evidence.
- Make incremental changes; avoid mixing feature additions with refactoring.
- Preserve APIs, data semantics, authorization and observable behavior unless authorized.
- Remove dead code only after checking references and dynamic usage.
- Run regression checks and report behavior-preserving changes and residual risks.
