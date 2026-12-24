# Civic Brief Roadmap

Public roadmap for the Civic Brief project.

---

## Phase 1: Demo (April 2026) -- Complete

The first working demo.

- [x] PDF upload and in-memory text extraction
- [x] Civic-context summarization (what changed, who is affected, what you can do, where the money goes, deadlines)
- [x] LLM-as-Judge independent factuality verification with confidence scoring
- [x] English and Spanish output generated simultaneously
- [x] On-demand translation to additional languages
- [x] Source document verification links
- [x] Google OAuth with usage tracking
- [x] Privacy by design: documents processed in memory, never stored

## Phase 2: Trust Loop (June 2026) -- Complete

Close the feedback loop. Turn the demo into a trusted civic service.

- [x] **C7: Automatic document feed ingestion** -- Monitor government RSS/API feeds, auto-trigger pipeline (shipped PR #34, March 2026)
- [x] **C8: Community verification UI** -- Structured feedback (factual errors, missing info, translation issues) (shipped PR #29, March 2026)
- [x] **Scenario Showcase** -- 5 real government documents from across the US (shipped PR #38, April 2026)
- [x] **C14: PostGIS brief tagging** -- Geographic tagging and a location page (shipped PR #53, April 2026)
- [x] **Multi-provider AI** -- Anthropic and Google models behind one interface (#54)
- [x] **Civic Eval Agent** -- Reading level, tone, and composite quality scores on briefs (#55)
- [x] **Security hardening** -- Prompt injection defense, persistent rate limiting, stricter CSP (#57, #58)
- [x] **Feedback loop** -- Community flags trigger re-verification (#73)
- [x] **Supabase Performance Advisor** -- Fixes applied (PR #74)

## Phase 3: Subscriptions (September 2026)

Location-based alerts, sharing, and engagement features. The September 2026 target has passed; a new date is not set yet.

- [ ] **User Dashboard** -- Signed-in home: my uploads, my feedback, my jurisdictions (moved from Phase 2)
- [ ] **C9: Location-based subscriptions** -- "Changes near me" via PostGIS
- [ ] **C10: WhatsApp/SMS sharing** -- Formatted brief sharing for messaging platforms
- [ ] **C11: Budget visualization + YoY comparison** -- Charts and personal impact calculators
- [ ] **C12: Notification system** -- Email/push when new briefs match subscriptions
- [ ] **C13: Bill tracking lifecycle** -- Monitor bills from introduction through signature
- [ ] **C15: Property tax impact calculator** -- Personal impact from budget changes
- [ ] **C16: District-wide resolution feed** -- Automatic school board coverage
- [ ] **C17: Community translation verification** -- Bilingual reviewers verify translation quality
- [ ] **Gamification** -- Contribution scores, badges, impact metrics
- [ ] **Jurisdiction Following** -- Users follow multiple jurisdictions (work, home, family)

## Phase 4: Scale (March 2027)

Multi-jurisdiction, multi-language, community-sustained platform.

- [ ] **C18: Newsroom embed widget** -- Drop-in civic brief for news websites
- [ ] **C19: Multi-jurisdiction dashboard** -- Compare across cities, counties, states
- [ ] **C20: International jurisdiction trees** -- India, Nigeria, UK government structures
- [ ] **C21: pgvector semantic search** -- Find related briefs across jurisdictions
- [ ] **C22: Audio briefs (TTS)** -- Text-to-speech for accessibility and mobile
- [ ] **C23: Map visualization** -- Geographic view of zoning and policy changes

---

## Milestones

| Milestone | Target | Description |
|-----------|--------|-------------|
| Demo v1 | April 2026 | Working demo with civic summarization pipeline (COMPLETE) |
| v1.1 Trust Loop | June 2026 | Feed ingestion, community verification, tagging, quality checks (COMPLETE) |
| v1.2 Subscriptions | To be reset | Location alerts, sharing, notifications |
| v2.0 Scale | March 2027 | International expansion, semantic search |

## How to contribute

See the [project board](https://github.com/pateljatin/civic-brief/projects) for current work. Issues labeled `good first issue` are a great starting point. Every issue includes problem context, success criteria, and scope boundaries.
