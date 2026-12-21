# Gyeoldesk release notes

Versions follow the Forkline scheme: `vX.Y`. The full list (v1.0 MVP on 1 NOV through v1.8 on 4 NOV) is on the Releases tab of Jason's Command Center.
The 20 NOV preview-lock release (e3e40f7) was not given a number.
Every entry records the feedback from real users that shaped it (standing rule, 3 NOV 2026).

## v1.16.1: WAR board Download JPG works again (10 DEC 2026)

**Feedback behind it**
- Jason, 10 DEC 17:17 KST: "Could not make the JPG. Try again, or use Print / PDF."

**What changed**
- Cause: the JPG step downloads three Pretendard font files to draw the sheet. Their GitHub address on the CDN started returning 404 (the font project moved the files), so every JPG failed. The page fonts were not affected (their style sheet follows the move).
- The JPG now takes the same files from the versioned npm package (`pretendard@1.3.9`). Checked on gyeoldesk.com's demo board: with the new address the JPG is made (772 KB).
- New UI test: clicks Download JPG on the demo WAR board at phone and desktop width and fails if no JPG is made.
- Metadata: no change (no new page or feature).

## v1.16: UI test gate in CI; muted text readable (1 DEC 2026)

**Feedback behind it**
- Jason, 1 DEC 04:52 KST, after reviewing the "free UI/UX studio" list: "make a plan to deploy all on preview and we write our own code to avoid cybersecurity risk." Plan approved on the desk 1 DEC 05:07 KST: "Approve plan, A" (Playwright and axe-core as pinned, CI-only test tools; everything else our own code).
- This week nothing looked at a page before Jason did, and the phone photo step had never run in a browser.

**What changed**
- New GitHub Actions check **UI tests**: the demo company in Chromium at phone and desktop width, Korean and English, every page (home, WAR, a WAR project, contacts, submittals, org chart, Users & access, Departments & ranks, My profile, a coming-soon page, the public home page). It fails on a script error, a page that does not finish loading, or a serious or critical accessibility problem, and keeps full-page screenshots for 14 days. It also runs the My profile photo step in a real browser: a 3000 × 2000 photo becomes a 512 px square WebP under 300 KB, and a GIF is refused.
- Found and fixed by the first run:
  - Muted grey text (dates, notes, breadcrumbs, positions, footer) was below the WCAG AA contrast minimum on every page: 3.35:1 on the page background. It is now 4.98:1 (`--ink-3` #7A8796 → #5F6B78), slightly darker.
  - The demo company's Users & access page stopped with a script error since v1.12 because one demo person had no role; the database never allows that, but the page now copes with a missing role and the demo person has one.
  - The read-only note on My profile now uses the small grey note style.
- Our own minimal static server for the tests (`tests/e2e/serve.mjs`); no other new code from outside.

**Metadata:** no change needed. Nothing new for people to use; the contrast fix changes colour only.

## v1.15: My profile and profile photos (30 NOV 2026)

**Feedback behind it**
- Jason, 30 NOV 14:52 KST: "there should be a Admins, Manager, and User Profile where you can update your personal info yourself and upload a profile pic."
- Jason's answers, 30 NOV: people change their own name (Korean and English), mobile and photo; photos show to anyone who can see the org chart; department, rank, title, role and email stay with admins and managers. Plan approved on the desk 30 NOV 15:07 KST, including removing a person's photo when their access ends.

**What changed**
- New page **My profile** (내 프로필) in the ☰ menu for everyone signed in: name in English and Korean, mobile number, and a photo (upload, replace, remove). Department, rank, title, role and email show read-only with a note to ask a manager.
- Photos: the browser crops to a centred square and saves a small WebP (512 px, under 300 KB) before upload. Files are private, one folder per company; only the person can upload their own. The org chart shows photos (initials when there is none) to anyone who can see it.
- Users & access: admins and managers can remove anyone's photo from the edit form. When access ends (left the company, access unticked, email changed) the photo comes off the chart at once, and the file is removed the next time an admin or manager opens Users & access.
- Database migration 0025 (gyeoldesk PR #26).
- Demo company: My profile shows the demo admin; changes and uploads are refused like every demo write.

**Metadata:** meta description, og:description, structured data, the "In use now" list and the GNC desk description (Korean and English) name personal profiles with photos. New page title: "My profile · <desk>".

## v1.14: Departments and rank ladder (30 NOV 2026)

**Feedback behind it**
- Jason, 30 NOV 14:49 KST: Ok-Hee can update names, contacts and titles, but "we need to figure out maybe for each company allowing them to input their departments and rank them."
- Jason's answers, 30 NOV: people inside a department are ordered by a rank ladder the company sets; admins and managers edit the lists. Approved on the desk 30 NOV 15:07 KST (Start).
- Before this, a department was free text on each person (one typo made a new department), the order of departments followed the people in them, and department names were English only.

**What changed**
- New page **Departments & ranks** (부서·직급) in the ☰ menu for admins and managers: Korean and English names, move up or down, add, remove. A department or rank with people in it cannot be removed; the page shows how many people are in each.
- Users & access: department and rank are dropdowns from those lists; the staff list is grouped by department and ordered by rank. Job title stays free text.
- Inside a rank, people are ordered by start date (new field on the person's edit form); without one, by the date they were entered in the system (Jason, 30 NOV on PR #25).
- Review fixes on PR #25 (Codex, Jason agreed): the migration no longer re-approves declined accounts or resets roles while filling in departments; departments with the same order number stay grouped.
- Org chart: departments in the company's order with their Korean names on the Korean page; people in rank order; the position line shows rank and title.
- Database migration 0024 (gyeoldesk PR #25) creates the lists from today's department names in today's order, so nothing moved. Ranks start empty.
- Demo company: two departments and a four-step rank ladder.

**Metadata:** meta description, og:description, structured data and the "In use now" list say the org chart follows the company's departments and ranks; GNC desk description (Korean and English) says "by department and rank". New page title: "Departments & ranks · <desk>".

## v1.13: Metadata covers team access and the org chart (30 NOV 2026)

**Feedback behind it:** Jason, 30 NOV 14:39-14:40 KST: "Is the org chart meta data updated" / "Please update the meta data, this should always be done."

**What changed**
- Search and link-preview text (meta description, og:description, structured data) and the readable "In use now" list name team access by role and the company org chart. Nothing there says who sees contact details.
- GNC desk description (Korean and English) names team access and the org chart.
- Every named page puts its name in the browser tab, for example "Org chart · GNC". Before this only Submittal status did.
- DEPLOY.md: metadata is updated in the same branch as any release that adds, renames or removes something people use; each release notes entry says what metadata changed.

**Metadata:** updated as above.

## v1.12: Manager access level (30 NOV 2026)

**Feedback behind it**
- Ok-Hee, 30 NOV 12:14 KST (KakaoTalk): she wanted to "register his email so that guy wouldn't keep asking you every time", but only an admin could add people.
- Jason, 30 NOV 13:00 KST: "We should create a manager level so she can actually update the companies roster and grant access, update office staff, and invite staff."

**What changed**
- New role **Manager** (매니저) between Admin and Executive. A manager opens **Users & access** from the menu and can:
  - add and edit staff on the roster, and send welcome emails;
  - approve access requests from any email, as Member or Executive;
  - end access for Members and Executives (untick, decline, remove).
- A manager cannot give Admin or Manager, and cannot change an Admin or another Manager. Their rows show locked.
- Managers see mobile numbers on Contacts. Internal WAR notes, the Final button and question tools stay Admin only.
- Only an Admin makes someone a Manager, from Users & access (Role column).
- New **Org chart** (조직도) page in the menu: the staff list by department, in rank order. Admins, executives and managers see it with email and phone. A member sees it only when an admin or manager ticks "Can see org chart" on their row (Edit on Users & access), and then sees names, departments and positions only.

**Backend:** migration 0023 and the notify function (jvholmes87/gyeoldesk, branch feat/manager-role). The database enforces every rule above, not only the page.

**Decisions (Jason, 30 NOV, chat):** team and exec only; end access except admins and managers; mobiles yes, internal notes no; any email (not every staff member has a GNC address).
**Org chart decisions (Jason, 30 NOV 13:05, chat):** contact details only for admins, executives and managers; members by per-person tick, names only; laid out by department in rank order (no reporting lines yet).

**Feedback behind the org chart:** Jason, 30 NOV 13:05 KST: "a company organization chart should be generated for the manager and exec to be able to see ... no contact info only admin, company exec, and desk manager can see."

## v1.11: Sign-in accepts the full 8-digit code (30 NOV 2026)

**Feedback behind it:** Ok-Hee, 30 NOV 12:08 KST (KakaoTalk): "It says to enter 6 characters, but on the site, the email sent 8 characters." Auth logs 12:05-12:09 KST: three codes requested, three sign-ins refused as "expired or invalid", two code requests refused for coming too fast.

**What was wrong**
- Sign-in emails carry an 8-digit code, but the code box sent the form as soon as 6 digits were typed. A typed code was always cut short and refused. A pasted code worked, which is why it was missed.
- The sign-in page said "6-digit code" (6자리 코드).
- Asking for a new code cancels the previous one, and the page did not say so.

**What changed**
- The code box waits for all 8 digits before it sends, and refuses fewer than 8.
- Korean and English text say 8 digits, and the code step says to use the newest email only, because a new code cancels the old one.

## v1.10: Page metadata covers Submittal status (24 NOV 2026)

**Feedback behind it:** Jason, 24 NOV 17:14: "Make sure all of the pages meta data is updated correctly."

**What changed**
- gyeoldesk.com: description, Open Graph description, structured data (JSON-LD) and the no-JavaScript summary now list Submittal status and Contacts with the WAR. The homepage tagline says the same in Korean and English.
- gnc.gyeoldesk.com: the company description (search, link previews, manifest) now names submittal status.
- Browser tab titles: each page now resets the title. Before, after opening a project's submittals, other pages kept that project's title. Submittal pages read "Submittal status · GNC — Projects Desk" and "P-02 · Submittal status · GNC — Projects Desk".
- Submittal status lede no longer names one company's tracker tabs ("Updated hourly from the project tracker").

## v1.9: Submittal status (24 NOV 2026)

**User feedback behind it**
- 17 NOV: Jason showed GNC's PMs and engineers a one-project submittal coverage review (26-1051). They liked it a lot: in Jason's words, it was "way easier and faster for them to see what they need to do, what is missing, where things are currently at."
- 23 NOV: Jason had an all-project version built (the Master Submittal Status PDF, 7 projects, 269 lines) and shared it with the team on Kakao as internal use only. He then asked for it as a Gyeoldesk feature.

**What changed**
- New **Submittal status** tile on the company desk, next to WAR and Contacts, and in the ☰ menu.
- All-projects page: counts per category for each project, one numbered team-action list, and an **Action needed only** filter that also lists every line that needs action.
- Project page (`#/submittals/<project key>`): key points, status chips, every line grouped by spec section, ▶ follow-up marker, days waiting since the sent date (red after 30 days), AF 3000 link when one is on Drive, and an **Open** filter. Approved, later and N/A lines show as compact rows.
- Each WAR project card links to its submittal status.
- Korean and English, phone layout, behind sign-in. The demo company (Halyard Works) has fictional lines only.

**Data**
- Source: PCES tracker tabs `04B_SUBMITTAL_LINES` and `04C_SUBMITTAL_NOTES` (approved by Jason 24 NOV), synced hourly like Contacts (backend PR jvholmes87/gyeoldesk#19, migration 0020).
- Internal status view only. It is not the official submittal register sent to the Government; those registers and tab 04_SUBMITTALS are unchanged.

**Decisions (Jason, 24 NOV, chat)**
- Own Submittals tile (not inside Projects, which stays "Coming soon").
- Tracker tabs + migration approved.
- Phase 1 = summary + project pages. PDF export in the same layout as the 23 NOV PDF is phase 2.
