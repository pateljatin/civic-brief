# Architecture Reference

## What We Are Building

An open-source platform that ingests government documents (budgets, legislation, meeting minutes, public notices) and produces plain-language civic intelligence in multiple languages.

Five components:
1. **Document ingestion pipeline** -- monitors government feeds, accepts PDF uploads
2. **Civic summarization engine** -- Claude API with civic-context prompting
3. **Budget visualization and tracking** -- parses financial data, YoY comparisons (future phase)
4. **AI quality assurance** -- LLM-as-Judge factuality scoring, confidence routing, community verification
5. **Public civic portal** -- mobile-first, shareable formats, source verification

## Repo Structure

```
civic-brief/
  src/
    proxy.ts                     # Next.js 16 proxy (CSP, privacy headers, cache control, session refresh)
    app/
      layout.tsx                 # Root layout: Fraunces/Outfit fonts, Vercel Analytics, nav
      page.tsx                   # Home page (client component)
      upload/                    # Upload form + result display
      brief/[id]/                # Individual civic brief (server component, async params)
      showcase/                  # Scenario showcase
      location/                  # Jurisdiction search
      landing/                   # Redirects to /
      auth/callback/             # Google OAuth callback
      api/
        summarize/               # PDF + sourceUrl -> civic brief
        translate/               # Translate an existing brief
        verify/                  # Re-run LLM-as-Judge factuality check
        feedback/                # Community feedback
        location/                # Fuzzy jurisdiction search
        limit/                   # Remaining daily document quota
        cron/                    # ingest, digest, keepalive (schedules in vercel.json)
        internal/ingest-feed/    # Feed worker (HMAC auth)
    lib/
      anthropic.ts               # Claude API client, generateJSON<T>() helper
      ai/                        # Vercel AI SDK model config and eval schemas
      eval/                      # Readability, tone, and composite scoring
      feeds/                     # Feed fetchers and dedup
      email/                     # Admin alerts and weekly digest
      pipeline.ts                # processCivicDocument() for feed ingestion (summarize route has its own flow)
      reverify.ts                # Re-verification triggered by community flags
      rate-limit.ts              # Supabase-backed rate limiting
      security.ts                # Input validation and error sanitization
      ssrf.ts                    # Fetch target checks, constant-time compare
      prompts/                   # civic-summarize, civic-translate, civic-verify
    components/                  # React components
  tests/
    unit/                        # Vitest
    integration/                 # Vitest
    e2e/                         # Playwright + axe-core
  supabase/migrations/           # Database schema, applied in filename order
  docs/
    claude/                      # This directory: reference docs loaded on demand
    superpowers/retros/          # Post-feature retros
```

## Civic-Context Prompting

The prompt (civic-v1.0) produces structured JSON answering:
1. **What changed?** -- The specific action, decision, or policy change
2. **Who is affected?** -- Which residents, businesses, groups
3. **What can you do?** -- Public comment periods, deadlines, how to participate
4. **Where does the money go?** -- Dollar amounts, budget line items, comparisons
5. **Key deadlines** -- Comment periods, effective dates, next meetings
6. **Context** -- How this compares to previous decisions, what it replaces

The model is instructed to ONLY use source text, never general knowledge. Every claim must be traceable.

## Next.js 16 Gotchas

- **params are Promises**: `const { id } = await params;` in page components
- **proxy.ts replaces middleware.ts**: Export `proxy()` function instead of `middleware()`
- **serverExternalPackages is top-level**: Not under `experimental` in next.config.js
- **Turbopack is default**: No `--turbopack` flag needed
- **React 19**: Concurrent features, use() hook available

## Status and Milestones

See `docs/ROADMAP.md` for phase status and milestones, and GitHub issues for open work.
