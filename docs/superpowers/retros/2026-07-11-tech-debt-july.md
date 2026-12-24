# Retro: Tech Debt July (PR #74)

**Date:** 2026-07-11
**Branch:** chore/tech-debt-july → main @ 5f7e4ac
**Scope:** Test baseline sync + Supabase Performance/Security Advisor (#37)

---

## What Shipped

1. **Test baseline** — unit 421→424, e2e 84→94 (both drifted since C19)
2. **Migration 013** — 15 FK indexes, brief_jurisdictions RLS (ERROR), sources policy merge, cleanup_rate_limits search_path
3. **Migrations 013b/c/d** — iterative fixes surfaced by code review: unquoted search_path, redundant 013b, missing auth.role() InitPlan wrapper
4. **Sources "Read sources" policy (final):**
   ```sql
   status = 'processed'
   OR ((select auth.role()) = 'authenticated' AND submitted_by = (select auth.uid()))
   ```
   Single policy, both auth calls use InitPlan, anon explicitly gated from submitted_by branch.

---

## What Went Well

- **Supabase MCP advisor integration** worked cleanly — pulled live findings, applied migrations, re-ran advisor to verify. Zero context switching to the dashboard.
- **Code review caught real bugs** — unquoted search_path would have re-triggered the advisor; auth.role() initplan was a genuine per-row re-evaluation.
- **Parallel agent review** covered 7 angles in one round; verifiers correctly REFUTED the CONCURRENTLY/lock finding before it made the final list.

---

## What Got Messy

- **Migration proliferation (013→013b→013c→013d)**: We ended up with 4 migration files for what should have been one. Root cause: 013 was applied to the DB before the disk file was corrected, then 013b was written, then the review found more issues. Better workflow: apply to DB only after the disk file is final.
- **013b is a permanent no-op** in the migration history. Accepted cost; documented in the file header.

---

## Intentionally Deferred

| Advisor Finding | Reason Ignored |
|---|---|
| `rate_limits` RLS no-policy (INFO) | Service-role only; no-policy = deny by default for anon, which is correct |
| Unused indexes (INFO ×40+) | Low-traffic app; indexes are anticipatory for v1.2 query patterns |
| Auth leaked password protection (WARN) | Google OAuth only; no password auth in this project |
| `handle_new_user` callable via REST (WARN) | Trigger function; REVOKE applied but advisor may be caching. No direct callers in app code. |

---

## Engineering Lessons

- **`ALTER FUNCTION ... SET search_path = public` (unquoted) is not the same as `= 'public'` (quoted)** — PostgreSQL accepts both syntactically but the Supabase advisor's check expects the literal string form. Always match the convention in migration 006.
- **RLS InitPlan pattern** — any `auth.<function>()` call in a USING clause needs `(select auth.<function>())` to avoid per-row evaluation. This applies to `auth.uid()`, `auth.role()`, and `auth.jwt()`.
- **Policy role scoping vs. merged policies** — the Supabase "multiple permissive policies" WARN pushes toward merging, but naive merging can drop a `TO authenticated` scope guard. The correct merge uses an explicit `(select auth.role()) = 'authenticated'` check inside the USING clause.

---

## Next

- User Dashboard (#81, v1.2 milestone): brainstorm next session
- #37 was already closed before this PR (was pre-closed); issue comments added for audit trail
