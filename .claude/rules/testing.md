---
paths:
  - "tests/**"
---

# Writing tests

- Unit tests: Vitest, in `tests/unit/`. E2E tests: Playwright and axe-core, in `tests/e2e/`. Setup: `tests/setup.ts`.
- Read nearby tests first and match their style.
- Red, green, refactor: write the failing test, run it to see it fail, write the minimal code, run it again, then refactor.
- Never mock the database. Use real Supabase or the test fixtures. Mocked database tests pass when production migrations break, and this has burned us before.
- Security functions (`isValidUUID`, `validateFile`, `sanitizeText`): test edge cases and adversarial inputs.
- API routes: test with real request objects, not mocks. Add new routes to `tests/e2e/pages.spec.ts`, following its `test.describe` pattern.
- Components: test rendered output, not implementation details. Add new ones to `tests/unit/components.test.tsx`.
- Every new page gets an axe-core scan in the E2E suite.
- Finish with `npm run test:check` to confirm no baseline regressions.
