# Deploying Gyeoldesk (site)

Every change goes **preview first, then live**. The scripts enforce it.

| Step | Command | What it does |
|---|---|---|
| 1 | `./stamp.sh` then commit | Version-tags CSS/JS so phones load the new files |
| 2 | `./deploy-preview.sh` | Opens a preview PR (`preview/<commit>`) on gyeoldesk-preview; when Jason merges it, the commit is on **preview.gyeoldesk.com** (`?org=gnc` for the GNC desk). Yellow PREVIEW bar on every page. Not indexed by search engines |
| 3 | Jason tests on his phone and approves on the GNC Review Desk | |
| 4 | `./deploy-live.sh` | Dry run: lists what would go live |
| 5 | `./deploy-live.sh --live` | Opens a **release pull request** (`release/<commit>`) to main with the same commit. Nothing is live yet. Refuses if the commit is not the one on preview or is not based on the current main |
| 6 | Jason merges the release PR on GitHub | gyeoldesk.com goes live (GitHub Pages builds from main) |
| 7 | `./deploy-live.sh --after-merge` | Checks main now holds exactly the tested files, then opens a sync PR (`sync/<commit>`) on each company desk repo (gnc.gyeoldesk.com, …). Jason merges it to publish |

**Metadata goes with every release (Jason, 30 NOV 2026: "this should always be done").** When a release adds, renames or removes something people can use, update in the same branch: the meta description, og:description and JSON-LD description in `index.html`, the readable `seo` block ("In use now" list), and the `description` / `description_ko` of each file in `companies/`. Give any new page a name in `shell(...)` so it gets its own browser tab title. The release notes entry says what metadata changed, or "Metadata: no change needed" with the reason.

Rules built into the scripts:
- The preview must be a commit (no uncommitted changes), and index.html must be stamped.
- `deploy-company.sh` is a dry run unless called with `--live` (normally only by `deploy-live.sh`).
- Live refuses any commit that was not on preview.
- Agents never push to main. Only Jason's merge of a release PR changes gyeoldesk.com. Main is meant to be protected on GitHub so this holds even if a script is wrong (settings below).
- Since 24 NOV 2026 `main` is protected on gyeoldesk-preview and gyeoldesk-gnc, so both scripts push a branch and open a PR instead of pushing main. A failed push stops the script; it never reports a sync that did not happen. Set `AGENT_RUN=<agent_runs id>` so the PR passes the agent_runs check.
- `--after-merge` refuses unless main's files match the tested commit exactly, so a squash or merge commit is fine but anything extra on main stops the company sync.

The preview uses the **live database**. Anything saved there (answers, roster changes, questions) is real. Database changes go through numbered migrations, approved on the desk, before the site code that needs them.

**Preview lock.** On preview.gyeoldesk.com, saving to the live database is locked by default (`assets/preview-guard.mjs`): finalizing or reviewing a WAR week, team access and roster changes, invites and other emails are refused before they leave the browser. Sign-in and reading still work. To test a save on purpose, press **Unlock** in the yellow bar; the bar turns red and saving stays on for that browser tab only until you press **Lock** or close the tab. This prevents accidents; the database's row-level security is still the real protection.

Test new flows with the fictional demo company first (`?org=demo`, never touches the database), then on preview with live data only if needed.

## Which pull requests go to main

- **Site changes** (anything under `assets/`, `index.html`, `demo/`, `site.webmanifest`, `sitemap.xml`): work on a feature branch, publish it with `./deploy-preview.sh`, and open **no** pull request of your own. After Jason approves the preview, `./deploy-live.sh --live` opens the one release PR (`release/<commit>`). Its head is exactly the commit on preview, which is what makes `--after-merge` safe.
- **Repository-only changes** (README, DEPLOY.md, `docs/`, `.github/`, tests) do not change what the sites serve. They may go to main through a normal pull request that Jason merges. Afterwards main no longer matches the commit on preview, so `--after-merge` stops by design. Before the next company sync, run `./deploy-preview.sh` from the merged main, check the preview, then run `./deploy-live.sh --after-merge`.
- Do not merge a feature PR directly into main. If one is open, close it in favor of the release PR.

Reconciled on 16 Nov 2026: PRs #6, #7 and #8 were feature PRs merged straight into main. Each had been tested on preview and main matched the tested files, but the company sync did not follow, so gnc.gyeoldesk.com stayed on 5c3da4a until 16 Nov. The rule above prevents that.

## Checks on every pull request

Every Claude or Codex pull request names its run-log row on its first line: `agent_runs row: <id>` (GNC_RULES §5.3). The PR template adds the line for PRs opened on GitHub; `deploy-live.sh --live` adds it to release PRs from `AGENT_RUN=<id>`.

GitHub Actions (`.github/workflows/ci.yml`) runs `node tests/*.mjs`, `./stamp.sh --check` and a merge-marker check on every pull request and every push to main. It never deploys. A red check means do not merge.

**UI tests (v1.16, Jason 1 DEC 2026: "Approve plan, A").** `.github/workflows/ui-tests.yml` runs on every push to any branch and every pull request, so a feature branch is checked before it goes to preview. It opens the demo company (`?org=demo`, made-up data, no backend) in Chromium at phone (390 px) and desktop (1280 px) width, in Korean and English, and fails on:
- a script error on any page;
- a page that does not finish loading;
- a serious or critical accessibility problem (axe-core, WCAG 2.1 A and AA);
- the My profile photo step (square WebP, 512 px, under 300 KB; non-photo files refused).

Screenshots of every page and the accessibility report are kept with the run for 14 days (Actions → the run → Artifacts). Look at them before merging a preview PR. Run locally with `npm ci --ignore-scripts && npx playwright install chromium && npx playwright test` (or set `PW_CHROME_PATH` to an existing Chrome). A new page gets a line in `tests/e2e/pages.spec.mjs`.

Test tools only: `@playwright/test` and `@axe-core/playwright` are pinned to exact versions in `package-lock.json`, installed with install scripts off, used only in CI, and never served by the site (the site has no build step and loads nothing from `node_modules`). The workflow has a read-only token and no secrets. Update them only in their own pull request, after reading the release notes. The static server the tests use (`tests/e2e/serve.mjs`) is our own code.

## Branch protection for main (Jason sets this on GitHub)

Settings → Branches → Add branch protection rule, branch name pattern `main`:
- **Require a pull request before merging**: on. Required approvals: **0**, because GitHub does not let an account approve its own pull request.
- **Require status checks to pass before merging**: on, and select **Tests and stamp check** and **Pages, accessibility and photo step (demo company)** once each has run at least once.
- **Allow force pushes**: off. **Allow deletions**: off.
- Leave "Do not allow bypassing the above settings" off so the owner can still recover in an emergency.

The company and preview repositories (`gyeoldesk-gnc`, `gyeoldesk-preview`) are written only by the deploy scripts and are not protected this way, because the scripts push to their main branch.

## License and third-party code

Gyeoldesk's own code is Copyright (c) 2026 Jason Von Holmes, all rights reserved. No open-source license is granted. Vendored third-party code keeps its own license. The notices travel with the code in `assets/vendor/THIRD_PARTY_NOTICES.txt`, so every deployed copy carries them. When you add or update a vendored file, update that file in the same commit.
