# MathQuest architecture notes

Contents: modules · data tables · the answer path · worksheets · rewards and the cosmetic ladder · caregivers, households and auth · devices and sign-in · the AI question writer and photo reading · offline practice · upgrades · front end and look · testing map.

Current as of 3.41.0 (updated 6 December 2026). Grades 3 to 12 are accepted (Grade 4 Number has content; Grade 3 is hidden until it does). `shared/youngLearner.ts` holds the reading-help rule (on by default for Grades 3 to 4, caregiver-only, shown as the `rh` class on `<html>`). Grade 3 to 4 lessons live in the `g34` bucket; new Visual types are `baseTen` and `groups`.

## Modules

| Area | Files |
|---|---|
| App wiring, config, context | `server/app.ts` (one JSON parser, 100 KB, except the photo route at 6 MB), `config.ts`, `context.ts` (`Ctx` carries db, config, clock `now`, optional seeded `rand` for tests, the rate limiters), `index.ts`, `cli.ts` (`create-admin`, `backup`) |
| Auth and sessions | `routes/auth.ts`, `session.ts` (cookies, sessions, `trustedDevice`, `renewDevice`, idle limit), `crypto.ts`, `ratelimit.ts`, `mail.ts` (Resend; `MemoryMailer` in tests), `routes/devices.ts` (pairing codes, approval, the "who is practising?" list) |
| Households | `household.ts` (owner and co roles, transfer, leave, account export and deletion), `routes/household.ts`, `export.ts`, `audit.ts` (the activity log; admin sees account events only) |
| Students, caregivers | `routes/students.ts` (`access()` is the one gate), `student_caregivers`, `note.ts` (optional invitation note) |
| Learning loop | `learn/service.ts` (sessions, `issue`, `next`, `answer`, hints, placement, skill map, offline packs), `routes/learn.ts`, `shared/engine/*` (BKT, struggle ladder, review, placement, session mix) |
| Content | `shared/generators/*` (topic files per grade and strand group; Grades 10 to 12 per course), `shared/lessons/*`, `content/*.json`, `curriculum.ts` loads JSON into SQLite |
| Checking and feedback | `shared/check.ts` (number, fraction, mixed, expression via math.js, choice, multi, order, match, point), `shared/feedback.ts`, `shared/mathspeech.ts` (also reads money as dollars and cents), `shared/tex.ts` (the `\dollar` macro), `shared/transcribe.ts` (text from a photo to answer shapes) |
| Worksheets | `server/worksheet.ts` (build from a seed, mark, `worksheet_marked`), `routes/rewards.ts` (GET sheet, POST mark, POST photo), `web/src/pages/Worksheet.tsx` |
| Rewards | `shared/rewards.ts` (pure XP, levels `50*L*(L-1)`, streaks, badges, the cosmetic ladder, `isUnlocked`), `server/rewards/service.ts` and `dashboard.ts`, `shared/palettes.ts`, `shared/backgrounds.ts` (drawn tiles and the Golden Retro picture), `weekly.ts` |
| AI | `server/ai/anthropic.ts` (spend-capped client; `callClaudeWithImage` for photos), `verify.ts`, `pipeline.ts`, `photo.ts` (reads numbered answers from a photo); admin review queue in `routes/ai.ts` |
| Jobs | `jobs.ts`: nightly backup, weekly email (once a week, catch-up), spend-cap roll-up, expired session clean-up |
| Upgrades | `routes/updates.ts` (admin page), `scripts/upgrade-agent.sh` (host cron helper), `update.sh`, folders `upgrade/` (requests), `upgrade-status/` (agent replies, read as untrusted input), `.state/` |
| Front end | `web/src/main.tsx` (router, `Shell`, idle watcher), `NavMenu.tsx` (the round menu), `pages/*` (lazy loaded except the home pages), `ItemInput.tsx`, `MathText.tsx` (KaTeX with the `\dollar` macro), `rewards.tsx` (`applyPalette`), `avatars.tsx`, `icons.tsx`, `tour.tsx`, `pwa.tsx`, `offline.ts` and `offlineStore.ts` (IndexedDB), `locales/en.json` and `fr.json` (`npm run i18n:check`; a test also fails when French equals English for a phrase) |

## Data (SQLite, WAL, numbered migrations in `server/db.ts`)

Migrations: 1 foundation · 2 learning · 3 AI bank · 4 rewards · 5 tours · 6 offline packs · 7 placement by strand · 8 challenges and family goals · 9 caregiver notes and messages · 10 usernames per household · 11 account deletion (`users.delete_at`) · 12 student activity (`audit_log.student_id`) · 13 avatar frames · 14 worksheet marking (`worksheet_marked`) · 15 device sessions (`sessions.device_id`) · 16 idle sign-out (`sessions.idle_ms`) · 17 kept colours (`cosmetic_kept`) · 18 printed sheets (`worksheet_sheet`) · 19 sheet hints (`worksheet_help`) · 20 grades 3 and 4 (students grade CHECK widened to 3 to 12, table rebuild). Add a migration instead of editing an old one; a test checks that the count equals the highest id.

Time zone for streak days and the weekly email is `MATHQUEST_TZ` (default `America/Toronto`).

## The answer path

`issue()` builds an item from `(skill, tier, seed)` (or an approved bank item), stores the full item in `pending_item` and sends the client only `toPublic(item)`. `answer(ctx, student, itemId, given, ms, extra)` loads the pending item, checks the response with `shared/check.ts`, updates BKT mastery, the attempt log, spaced review and (for practice) the struggle ladder, then calls `onAnswered` in the rewards service and returns kind feedback. `extra` carries `worksheetBonus` and `printedBonusPercent` for worksheet marking. A reward row (`reward_state`) is created on first read, so a test that sets XP must read `/api/learn/rewards` first.

## Worksheets

A sheet is its topics, difficulty, length and seed; the same seed rebuilds the same questions and key. Marking (`markWorksheet`) rebuilds the sheet on the server, puts each answer through the normal `answer()` path (so it pays practice XP and updates skill progress), adds a finishing bonus when every question has an answer, and records the sheet in `worksheet_marked` so it counts once. A caregiver can type the answers in or have them read from a photo; both end in the same POST. Every sheet that is opened gets a short code (`worksheet_sheet`, 8 characters without I, O, 0, 1) shown as `XXXX-XXXX` and as a QR code (`shared/qr.ts`, drawn as an SVG path) in a repeating table header row, so it is on every printed page. `/app/mark?c=CODE` resolves the code (`GET /worksheets/:code`, the student's own caregivers only, rate limited) and opens the sheet ready to mark (`mark=1`); a signed-out scan is remembered by `web/src/returnTo.ts` (sheet links only, 30 minutes) and resumed after the magic link. The worksheet builder (`WorksheetBuilder` in `web/src/pages/Progress.tsx`) finds topics with `shared/worksheetSearch.ts` (`parseQuery` reads a grade typed as "grade 7"/"gr7"/"g7", `searchExpectations` needs every word to match code, strand name or wording and ranks code, then strand, then wording; `highlight` marks the matches); the chosen topics go into the sheet name as before. Sheets that were printed and not yet marked are listed on the student's progress page. A student can work from the paper with the app beside it (`web/src/pages/SheetHelper.tsx`, `/app/mark?c=CODE` or `/app/learn/sheet`): `POST /learn/sheets/open`, `GET /learn/sheets`, `POST /learn/sheets/:code/help` serve only the student's own sheets (404 for any other), give a scratchpad and the hint ladder by question number, never the question or answer, and store only a hint count per question (`worksheet_help`), which marking reads so those answers earn what they would in practice, then deletes. Right answers on a printed sheet earn the caregiver's `printedBonusPercent` extra (default 25, set on the defaults card, 0 to 100), as its own `printed` reward line: a share of the answer's own points only.

Photo reading (`PHOTO_GRADING=true`, needs the Anthropic key, own cap `PHOTO_MONTHLY_CAP_USD`): the page shrinks and redraws the picture, sends it to one request, and the reader only copies what is written per question number. It is never given the answers or anything about the student, nothing is stored, and the caregiver confirms every answer before marking. Only counts reach the usage table and the activity log.

## Rewards and the cosmetic ladder

XP per answer by tier, hints lower it, a miss earns a small effort reward; extras for skill and topic mastery, comebacks, daily start and goal, weekly challenges, worksheet finish and printed sheets. Colours unlock at Classic 1, Sunrise 2, Forest 4, Golden Retro 6, Ocean 8, Twilight 10, Candy 12; avatars by level (Axolotl at 9); frames by level or badge. When the ladder moves, `cosmetic_kept` records what a student already had so nobody loses anything, and `isUnlocked(c, level, badges, kept)` reads it. Changing a level means updating tests and the e2e that boost XP to unlock colours.

Backgrounds: each palette has a faint drawn SVG tile, except Golden Retro, whose picture (`web/public/backgrounds/golden-retro.webp`) is held still behind the page by a fixed `body::before` layer, full screen height, repeating sideways. All are off for the Plain background setting, high contrast and print. Text must sit on solid cards, never on the picture (the iPad spec checks this).

## Caregivers, households and auth

Caregivers are invited by email (admin invites, or a caregiver shares a student). Magic links are single-use, 15-minute, bound to the browser that asked. Cookies are HttpOnly, Secure, SameSite=Lax with double-submit CSRF; every endpoint validates with zod. The admin manages accounts and sees counts and account-level audit entries, never a family's data; caregiver-only account routes use `familyOnly` (403 for admin), student-scoped routes answer 404 through `access()`.

Households: `access()` in `routes/students.ts` is the one gate to a student (owner or co link, never admin; 404 otherwise). Owners and co-owners can delete, share, unshare and change a PIN; neither can remove the other; ownership can be transferred; a caregiver can leave a shared child. Usernames are unique per household. Sharing and inviting never reveal whether an address has an account; inviting a parent to a student needs an explicit student choice. `tests/household-isolation.test.ts` is the regression net: add any new student-scoped route to its `ROUTES` table.

## Devices and student sign-in

A student's device shows a 6-digit pairing code and a caregiver approves it; the device then holds a trust cookie (one year from its last use; each use renews it, and `GET /devices/status` recognises an approved device by that cookie, so a returning device is never asked for a new code). On an approved device the sign-in page lists the approving caregiver's children by first name and avatar (`GET /devices/students`, approved devices only), the child taps a tile and types a 4-digit PIN (`POST /auth/student` accepts a `studentId` or a username, with the same wrong-PIN count and 15-minute lock). A student sign-in lasts 30 days of use, renewed past its half-way point, is linked to the device (removing a device signs that device out), and where the caregiver has more than one child it also ends after 20 minutes without use (`idle_ms`; the page mirrors this and returns to the tiles). The last child to sign in on a browser is remembered in local storage only as a convenience.

## The AI question writer

Admin-only. Prompts carry skill ids, grade and tier, never student data. Drafts are verified by recomputing the answer, filtered for banned terms and links, and wait in a review queue; about one practice item in four comes from the approved bank. Spend is capped per month, checked against the worst case before each call.

## Offline practice

`offlinePack()` chooses up to 20 `(skill, tier, seed, target)` items and stores them in `offline_pack`. The device builds each question from the same shared generators, grades locally, keeps answers in IndexedDB; `offlineSync()` rebuilds each question from its seed and runs the normal `answer()` path, so each counts once. Packs expire after 7 days (answers accepted 7 more); at most five per student. The service worker caches the app shell, `/assets/`, `/icons/` and `/backgrounds/`, and never touches `/api/`.

## Front end and look

Preact, Vite, TypeScript, a strict CSP (images from `self` and `data:` only; nothing from third parties, except that frames may come from `https://www.youtube-nocookie.com` for the overview video). The look is the soft theme: rewards strip as a floating pill, one round menu button (`NavMenu`, class `navsheet`; keep class names unique, the worksheet's `.sheet` once collided with the menu's), soft elevation, no outlines. `html[data-side]` separates the student and caregiver looks; tokens come from the palette as CSS variables. Disclosure headings (`summary`) are at least 44 px tall. Money is written with `f.D(amount)` in generators (the TeX macro `\dollar`, "$45.50" in English and "45,50 $" in French), never a literal `$`, which starts maths.

The student scratchpad (`web/src/Scratchpad.tsx`) draws strokes on a canvas with Pen and Erase; the erase geometry and the undo history are pure code in `shared/scratch.ts` (`eraseAt` cuts strokes where the 12 px ring passes, `History` snapshots the whole drawing so drawing, erasing and Clear can all be undone). Nothing is saved or sent.

The logo is a vector (`web/public/brand/logo.svg`, copied to `web/public/favicon.svg`); the PNG install icons are drawn from it by `scripts/make-icons.mjs` (shield 90% of the height on standard icons, 70% on the round one so the whole shield stays in the safe area; `scripts/make-icons-config.mjs` holds the numbers and `tests/icons.test.ts` checks them). Logo changes need the owner's sign-off.

Certificates (`web/src/pages/Certificate.tsx`, `GET /students/:id/certificate`) print as a landscape Letter page sized in `cqw`, with the ornate border drawn in code by `web/src/certBorders.ts` (baroque offered; filigree and deco ready), colours from `shared/certificate.ts` (`certColours`: classic gold, student's colours with a contrast fallback, black and white), the student's avatar and frame, a ribbon seal and signature lines. The `@page` landscape rule is added only while that page is open, so worksheets keep printing portrait.

The signed-out home page (`web/src/pages/Home.tsx`, shown at `/` and `/app` when nobody is signed in) puts the caregiver sign-in (`SignIn` with `home`), the student link and the overview video (`web/src/OverviewVideo.tsx`) together; other signed-out paths keep the plain `SignIn`. The video is on YouTube (id in `shared/video.ts`): a still picture kept on the server shows until play is pressed, then the player loads from the no-cookie address in a sandboxed frame (the one CSP exception, `frameSrc`); it is on the caregiver Help page too and never on student pages.

## Walkthroughs and the Help page

`shared/guide.ts` holds `GUIDE_VERSION` (one number each for caregivers and students), the Help topic lists and the "what is new" items. Tours (`web/src/tour.tsx`, steps in `TOURS`) stay at about eight steps; detail goes on the Help page (`web/src/pages/Help.tsx`, `/app/help`, from the round menu). Text is in the locale files: `tour.<kind>.<step>.title|body`, `help.<kind>.<topic>.title|body`, `help.new.<kind>.<item>`, `whatsnew.*`. Students in Grade 5 and below read the `.y` version of a key when it exists (`gt()` in `web/src/guide.ts`). Completing a tour also records `whatsnew-<GUIDE_VERSION>` in `tour_seen`; people who finished earlier see a one-time banner until they dismiss it or open the news. Each news item has a small decorative picture in `web/src/newsVisuals.tsx` (shown on the card, in the news walkthrough and on the Help page; a test requires one per item). Tour steps with nothing on the page to highlight have a picture too (`web/src/tourVisuals.tsx`, keyed `<kind>.<step>`; a test requires one, except the welcome and Learn it first). Any release that adds or changes a feature updates these and bumps `GUIDE_VERSION`.

## Testing map

`tests/generators.test.ts` (every registered skill) · per-set independent arithmetic tests · `lessons`, `content-links` · `learn`, `offline` (API) · `rewards`, `weekly`, `worksheet`, `worksheet-marking`, `printed-bonus`, `photo-grading` (mock Anthropic server), `golden-retro`, `dollar-sign`, `palettes`, `backgrounds`, `device-trust`, `shared-device`, `household-isolation`, `household-sharing-safety`, `secret-scan`, `security-exposure`, `i18n`, `pwa`, `upgrade-*`, `updates`, `invite-note`, `ai-pipeline` · e2e specs `foundation`, `learning`, `tour`, `offline`, `welcome` and `ipad` (five iPad sizes in both orientations, turning the iPad, taps under 44 px, inputs under 16 px, sideways scroll, text on the picture) at phone, tablet and desktop sizes, with axe WCAG 2.2 AA scans and CSP/page-error tracking.
