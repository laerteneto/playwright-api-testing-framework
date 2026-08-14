---
description: 'Use when editing API framework utilities under utils/**/*.ts. Preserves logging diagnostics, backward compatibility, and DRY reusable abstractions.'
applyTo: 'utils/**/*.ts'
---

# API Utility File Instructions

- Preserve backward compatibility of utility APIs unless change is explicitly requested.
- Avoid broad refactors when a focused fix is sufficient.
- Keep logger integration intact so assertion failures retain request/response context.
- Reuse existing patterns and naming conventions in current utility modules.
- Add or update utility code only when reuse across tests is clear.
- Keep utility methods deterministic and side-effect boundaries explicit.
- Do not duplicate existing helper behavior in a new utility function.
