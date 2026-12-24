---
name: next
description: Tell Jatin the most useful next step in this project. Use when they ask what to do next, what they are missing, or seem unsure how to proceed.
---

Look before you answer. Check the git status, open pull requests and their checks, the latest spec or plan, failing tests, and CLAUDE.md. If you can list scheduled tasks, check which ones cover this repo.

Then reply in under 120 words:

1. **Next:** the one step that matters most, and why. If it is safe and can be undone, offer to start it now.
2. **Automate:** one chore here that a routine should own, with its schedule. Skip this if nothing repeats.
3. **Missing:** one gap in how this project is set up, such as no verify skill, no written principles, or a stale doc. Skip this if there is none.

Never give a list of tips. When they say yes, do it. For a routine, write the whole prompt yourself: the goal, what done looks like, a draft PR and no merging, and quiet when nothing changed.
