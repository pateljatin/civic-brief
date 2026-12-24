# Retro: Claude Code setup (PR #75)

Merged December 24, 2026 as `383a2dc`.

## Shipped

- Cleaned up CLAUDE.md; added the `verify` and `next` skills, test rules, and `docs/SECURITY.md`.
- Moved the PR assistant action to v1.
- Pinned the CSP check to Ubuntu 24.04, because Playwright 1.59.1 does not support 26.04.
- Matched privacy and sign-in wording to what the code does.

## Verification

- PR checks and CI on `main` passed.
- Production: home, upload, showcase, and demo brief render with no console errors.

## Learned

- The home and showcase pages look empty in a screenshot taken right after load. Wait a few seconds before judging them.

## Open

- The first PR assistant run on v1 failed because the repo had no credential for it. PR #76 switched it to a `CLAUDE_CODE_OAUTH_TOKEN` secret, and it then ran successfully.
- Follow-ups merged the same day: the demo brief label (#77), a fork check for the PR assistant (#78), and hashed IP addresses for rate limiting (#79).
- Old rate limit rows with raw addresses were deleted after an export, and a new row was confirmed hashed.
- CI skips the browser tests because the Supabase secret is not set.
