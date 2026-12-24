# Security Threat Model

What Civic Brief protects, from whom, and where the defenses live. Implementation details and the current list of layers are in `docs/claude/security.md`.

## What we protect

| Asset | Promise |
|---|---|
| User privacy | Reading needs no account. Google sign-in is optional, and the only personal data we keep is what sign-in, usage records, feedback, and rate limits need. No advertising or cross-site tracking |
| Signed-in sessions | One user can never read or change another user's data |
| Document confidentiality | Uploaded PDFs are processed in memory and discarded, never stored |
| API integrity | Rate limits, SSRF protection, and prompt injection defenses hold under hostile input |
| Infrastructure | Cron endpoints, the Supabase service role, and API keys stay out of reach of clients |

From documents, we store only the briefs we generate, their source URLs, and processing details such as a content hash and confidence scores. Rate limiting stores an HMAC-SHA256 of each IP address, keyed with a secret derived from the Supabase service role key, not the address itself. The hash is pseudonymous, not anonymous: anyone holding that key can test which address produced it.

## Trust boundaries

1. **Browser to API routes.** Every request body, file, and URL is untrusted.
2. **Document text to the AI model.** A document can contain instructions aimed at the model. Its text is data, never instructions.
3. **Server to the web.** Any URL we fetch can point at an internal host.
4. **Scheduler to cron routes.** Only callers with the secret may trigger them.
5. **Google sign-in to the app.** The OAuth callback turns a code from the browser into a session.
6. **Server to Supabase.** The service role bypasses row security, so it stays on the server.

## Threats and defenses

| Threat | Defense | Where |
|---|---|---|
| Malicious or oversized upload | PDF only, 10 MB maximum, no disk writes | `src/lib/security.ts` |
| Script injection | Text sanitization, CSP | `src/lib/security.ts`, `src/proxy.ts` |
| Prompt injection | Pattern stripping, XML delimiters around untrusted text | `src/lib/prompt-sanitize.ts` |
| SSRF | HTTPS only, default port, private IP rejection after DNS lookup | `src/lib/ssrf.ts` |
| Forged sign-in or open redirect | One-time `state` cookie, redirect host allowlist | `src/app/auth/callback/route.ts` |
| Reading another user's data | Row level security on user tables | `supabase/migrations/` |
| Forged cron calls | Secret compared in constant time | `src/lib/ssrf.ts` |
| Abuse and cost exhaustion | Per-IP rate limits | `src/lib/security.ts`, `src/lib/rate-limit.ts` |
| Leaked internals | Error sanitization, no stack traces to clients | API routes |

## Accepted risks

- The CSP allows `unsafe-inline`, because removing it breaks hydration on Next.js 16 with Turbopack. See issue #61.
- DNS can change between the SSRF check and the fetch (DNS rebinding).
- Persistent rate limiting fails open if Supabase is unavailable, so an outage does not take the site down.

## Out of scope for code review

Denial of service, regex denial of service, outdated dependencies (Dependabot covers these), and theoretical issues without a concrete exploit path.

## When to update this file

Update it in the same branch as any change that adds a trust boundary, stores a new kind of data, fetches from a new source, or accepts a new risk.
