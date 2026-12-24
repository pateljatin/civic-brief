---
name: verify
description: Verify civic-brief end to end after a change. Runs type checks and the test baseline, walks the golden path in a browser, and reports pass or fail with evidence.
---

Test the golden path and report evidence. Do not just assert success.

## Sequence

1. **Types:** run `npm run typecheck`. Report any errors.

2. **Test baseline:** run `npm run test:check`. Report pass or fail, and any regressions.

3. **App:** check whether something already answers at `http://localhost:3000`. If not, start `npm run dev` in the background and stop it when you finish. Use `https://civic-brief.vercel.app` only when asked to verify production.

4. **Browser golden path** (Playwright tools):
   - Home page: take a screenshot.
   - `/upload`: confirm the upload form is present. Do not submit a document.
   - `/showcase`: confirm at least one scenario card renders.
   - `/brief/demo`: confirm the demo brief renders with a confidence score.
   - Any page the change touched.

5. **Report:**
   - Screenshot filename for each page visited
   - Console errors observed
   - Pass or fail for each step
   - Overall verdict: PASS or FAIL, with specific failure details

Do not invent results. If you cannot verify a step, say so explicitly.
