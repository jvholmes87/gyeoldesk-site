## Required cybersecurity review

For every public or private repository change, follow [.github/SECURITY-BASELINE.md](.github/SECURITY-BASELINE.md). Run the security checks before pushing and preserve existing project approval, ownership and release rules. Never publish real credentials or private personal data, including in Git history, CI logs or artifacts. A passing scanner does not replace application or publication review.

## Read first

Agents also follow the owner's workflow rules, kept in the private backend repository. This repository is public: keep operational documents, decision records and private company data out of it.

## Engineering workflow

- One work package per session, on its own branch from `main`, opened as a pull request. Jason reviews and merges every pull request. Agents never merge, force-push, deploy or change repository settings without his chat approval.
- Site changes follow [DEPLOY.md](DEPLOY.md): `./stamp.sh`, preview first, then the release pull request, then `./deploy-live.sh --after-merge`.
- Every pull request body carries `agent_runs row: <uuid>` (or `agent_runs row: none (Jason)`).
- Run the tests before pushing: `for t in tests/*.mjs; do node "$t"; done`, `./stamp.sh --check`, and `npx playwright test` for UI changes. Test with the fictional demo company (`?org=demo`).
- End with the handoff (Done / Evidence / Needs human / Logged) so the next agent, Claude or Codex, can pick up the work from there.
