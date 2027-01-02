# Architecture and design

Updated: 2026-11-16 (Asia/Kolkata). Start with `STATUS.md` for current activation state.

## Runtime

Buildless HTML/CSS/ES modules served by Cloudflare Workers Static Assets. A small Worker now provides aggregate-only usage collection, D1 daily totals and scheduled owner reports. No runtime LLM calls. Most assets remain asset-first. The one bundled dependency is the official Supabase JS client, generated with esbuild for optional adult authentication.

| File | Responsibility |
| --- | --- |
| `public/index.html`, `public/landing.js`, `public/landing.css` | Welcome page, three-path activity hub and language picker |
| `public/kids.html` | Reasoning/Kids shell; loads existing `kids.js` |
| `public/kids.js` | Kids UI, session state machine, memory timing, history, reports |
| `public/kids-engine.js` | Pure grade/stage generators, scoring, evidence and progression |
| `public/classic.html`, `public/app.js`, `public/engine.js` | Original general-purpose app and isolated history |
| `public/style.css` | Shared responsive green/cream design system |
| `public/account.html`, `public/account.js` | Adult sign-in/account screens |
| `public/auth-core.js` | Pure config validation, progress keys, injected auth-service adapter |
| `public/auth-client.js` | Conditional SDK loading, PKCE client, verified current user |
| `public/auth-config.js` | Public project URL/key and provider-enabled flags; Google enabled after public provider-settings verification; email sender setup deferred |
| `public/vendor/` | Reproducible official SDK bundle and licence |
| `public/_headers` | CSP, referrer and MIME policies; no-store account page |
| `scripts/configure-auth.mjs` | Validate and write public auth configuration |
| `scripts/build-auth.mjs` | Rebuild SDK bundle; never hand-edit vendor output |
| `server.mjs` | Local static preview at 127.0.0.1:5188 |
| `wrangler.jsonc` | Existing `reasonlab` Worker, assets from `public/` |

## Session and scoring flow

Choose anonymous learner slot (1–3), grade (1–10), and stage (1–3). Daily sets are seeded by browser-local date plus learner/grade/stage. Check-ins and practice use cryptographic random seeds as input to deterministic generators. Questions are unique within a session; templates and questions can recur between sessions.

Modes: daily = 12 mixed questions, check-in = 20 mixed (5/domain), practice = 8/12/20 with optional area filter. Areas: numbers, visual repeating groups, logic and memory. Grade/stage parameters increase construction complexity; they are not validated curriculum/age norms.

Memory state: `ready → showing → hidden`. A readiness click starts a wall-clock timeout. Digits are removed from the rendered DOM before options appear. Back/next are disabled during display. Hidden-tab interruption or leaving during display marks assistance/interruption. Practice can generate a new number; check-ins cannot replay. Full browser suspension can still affect timing; no scientific timing precision is claimed.

Scoring counts exact keyed answers, with skips counted incorrect. Learning-map evidence filters by version, learner, grade, stage, complete check-in, no assistance/interruption, and unique seed; then selects the latest five. Per-domain categories require two check-ins and ten questions. Thresholds are explicit product rules (80% / 50%), not normative or validated cutoffs. Stage suggestions require all four areas strong at preceding stages; levels remain selectable.

## Storage and identity

Guest keys: `reasonlab-kids-history`, `reasonlab-kids-settings`.
Authenticated keys append `:<Supabase user UUID>`. Supabase `getUser()` verifies identity before that history loads. Classic retains `reasonlab-history` independently. Authentication changes clear active in-memory sessions and reload the appropriate local store. Guest records are never silently imported into an adult account.

Up to 150 kids summaries per account/guest store; each summary includes version, profile, grade, stage, seed, mode, date, elapsed seconds, totals, assistance and domain totals. Raw answers and memory stimuli remain in memory unless exported. Last report adds recommendations and learning-map evidence. No cross-device sync exists.

Supabase tokens use sessionStorage under `reasonlab-auth-v1`. A tab-local session supports same-tab PKCE return. Google requests `openid email profile` only. Email uses `signInWithOtp` followed by `verifyOtp(type: email)`. Provider-side rate limits enforce request throttling; the UI resend delay is only a convenience. No passwords are handled.

Local history is not encrypted and is accessible to someone with browser/device access. Account key separation is not a server security boundary. Future cloud sync requires real access policies, consent and deletion controls, and integration tests.

## Important design decisions

- Maintain the existing visual identity and guest access rather than require children to register.
- Use generated original exercises; no restricted clinical test items.
- Use supportive practice feedback; no IQ conversion or fixed logical/memory identity label.
- Do not use grade as a substitute for age norms.
- Integrate a managed auth provider rather than implement credential storage or OAuth token verification ourselves.
- Keep Google/SMTP secrets entirely in Supabase. Only publishable client configuration belongs in the site.
- Keep hosting and GitHub source aligned; GitHub CI checks code but does not automatically deploy.

## Verification and extension points

`tests/engine.test.mjs`: Classic generators, exhaustive logic entailment, scoring.
`tests/kids.test.mjs`: all grade/stage/area/length combinations, solutions, exclusions, progression.
`tests/auth.test.mjs`: mock-backed auth adapter, key/URL validation and local isolation.
CI: Node 22, locked install, tests, SDK build, generated-bundle diff check.

UI files are currently large imperative modules. Before major new features, consider extracting state/storage and view renderers into small modules while preserving tested flows. Add cloud storage only with explicitly designed ownership and migration. A credible IQ assessment remains a separate licensed/validated measurement project.

## Discovery extension

`discover.html`, `discovery.js`, `discovery-engine.js`, `discovery-data.js` and `discovery.css` implement separate original interest/preference questionnaires, career exploration and family guidance. See `DISCOVERY-DESIGN.md` for scoring, module ownership, storage and safeguards. Owner setup instructions are in `docs/AUTH-SETUP.md` and `docs/TECHNICAL-HANDOFF.md` only; the former public setup page was removed at the owner's request.

## Authentication activation handoff

Google sign-in is the first activation target. Supabase project `krbuoncrksahcrnufprg` is connected with public configuration, and Google Cloud project `reasonlab` is created. Google provider is verified enabled and the app Google flag is true; email remains disabled. Real consent/callback verification is pending. Read `TECHNICAL-HANDOFF.md` for the exact URLs and remaining steps.

## Google activation boundary (2026-11-16)

The dedicated Google Cloud project `reasonlab` now has an External / Testing registration and a Web OAuth client. Its server callback terminates at Supabase, which holds the Google client secret; the static app receives no provider secret. The owner reported completing provider setup, and the public Supabase settings endpoint now confirms Google enabled. The app enables Google only. Real user consent and callback remain to be verified; provider credentials remain confined to dashboards.

## French learning extension

`french.html`, `french.js` and `french.css` own the responsive course, lesson/quiz state, role plays, stories, searchable phrasebook, reference shelf, voice studio and family reports. `french-data.js` owns original curriculum with stable IDs. `french-engine.js` owns scoring, content generation, validation and review scheduling; `french-audio.js` owns browser audio lifecycles. See `FRENCH-DESIGN.md`.

French keys use `reasonlab-french[:verified-user-id]:learner-N`. French selection preferences use the existing settings key plus `:french`, with Kids settings only as an initial fallback. School grade is context, not a language placement. Completed mixed/text lessons update best stars and latest accuracy; listening-only sets, checkpoints, stories and conversations add activity evidence without claiming whole-lesson completion. Only the first response counts, helped answers are excluded from independent correct totals, and partial activities now auto-save as resumable checkpoints (see the journey extension below).

Review intervals are 1/3/7/14/30 days after successful due reviews (80% threshold). Early repeated success cannot advance the interval box; lower scores return to one day. The latest ten completed activities feed reading/listening/writing/conversation feedback; fewer than ten items in an area yields an exploration label. Thresholds are product choices, not calibrated language levels. History is capped at 100 summaries per learner.

Browser synthesis uses an available French voice only. Record/replay uses `getUserMedia` and `MediaRecorder`, temporary blob URLs and no network upload. Recognition is optional, separately explained/gated and may use the browser provider's server; transcripts are ephemeral. Generation tokens prevent late streams or callbacks from restarting a cancelled activity. All tracks stop on timeout, navigation and hidden tabs. `media-src 'self' blob:` allows temporary playback; French routes permit only same-origin microphone use and deny camera use. No API keys or backend resources added.

Cloudflare explicitly serves a `404.html` for missing assets, including both old setup-page paths. The local preview server's root-path check was fixed to allow `/` on Windows while preserving path traversal rejection.

## French journey, pictures and resuming (2026-11-16)

`french-journey.js` defines six ordered chapters, six new conversation missions, a learner-selected weekly rhythm, checkpoint validation and derived achievements. `french-learning-ui.js` renders the journey, lesson pictures, flashcard deck and passport; `french-journey.css` adds its visual treatment. `french-pictures.js` supplies original accessible SVG illustrations: 25 picture topics, quantity/color cards and scenes for all 36 lessons. Abstract phrases use explicitly labeled scenes, not misleading exact illustrations.

`french-activities.js` reconstructs every activity from trusted course content and a saved kind/id/seed descriptor. Drafts contain bounded answer strings, first responses, retry feedback, question index, token indices, typed input and help state; they never contain task HTML or audio. Content versions reject incompatible old drafts. Daily review stores its chosen lesson IDs so later progress cannot change a resumed question set.

The existing French storage object atomically contains `journey` alongside its legacy lesson/history fields; old progress without this nested property migrates to an empty journey. One current checkpoint, plan, mission results and flashcard reflections are scoped to the existing verified-account/guest + anonymous learner key. Save after interactions, typing, pause, visibility loss and page exit. Completing an activity clears its checkpoint in the same write as its result. Starting another activity asks before replacing an unfinished checkpoint. A failed storage write is announced and unload protection remains when progress is memory-only. Guest data is not silently imported into an adult account. This remains same-device storage, with no cloud-sync or live-login claim.

Lesson goals require at least 70% first-answer accuracy without credit for helped answers. A chapter stamp requires all six lesson goals and its own mission at 70%+, every turn answered, without help. Six independent chapter stamps unlock the final passport. Achievements derive from best stored evidence and do not multiply on retries or vanish after a weaker attempt. Picture-card reflection earns a review achievement, not a language-ability score. Existing reasoning/Discovery state is untouched.

## Child names and avatars (2026-11-16)

`child-profiles.js` owns ten original fixed SVG portraits, validation and account-scoped nickname/avatar storage. `child-profile-ui.js` renders adult-account onboarding/editor and the shared top banner on Kids, French and Discovery. `child-profiles.css` provides responsive radio choices and banner styles. Three existing learner slots remain the stable progress identity; changing a nickname/avatar never changes result keys. Names are trimmed to 1–30 characters and HTML-escaped. Any avatar is available to any learner; no gender, photo, birth date or child email is collected.

Profile metadata uses `reasonlab-kids-settings:<verified-user-id>:children`; guests do not receive account profiles. Saving selects that slot in Kids/Discovery and French settings while preserving grade/stage. Profile details stay in localStorage, outside Supabase and learning exports; no encryption or cloud sync. First-login setup is shown above the account card when no saved profiles exist. Setup is optional and shown again on a new device. Top-banner sign-out calls the existing navigation guard before Supabase local sign-out. French checkpoints save before leaving; Kids/Discovery retain their existing discard confirmation.

Tests: `tests/child-profiles.test.mjs` covers validation, account isolation, preservation and storage failure; `tests/browser/child-profiles.mjs` covers mocked authenticated onboarding, ten choices, escaped names, reload, page banners, learner/account switching, 320px layout, French sign-out guard and guest cleanup. No real Google identity is used by this test.

## Website-wide themes and language entry (2026-11-16)

`themes.js` owns six allowlisted original SVG themes and a shared theme/language dock. `themes.css` styles page backgrounds, buttons, cards, banners, learning controls, dialogs and navigation while retaining semantic answer colors and vocabulary illustrations. The theme is stored in `reasonlab-theme` for this browser, shared across all learners and adult/guest contexts. No identity or learner data is stored in that preference. An old scoped theme migrates when encountered if no global choice exists; global choice takes precedence. Unknown values fall back to Classic; failed saves show a preview-only message.

Kids, French, Discovery and Account mount the dock through `child-profile-ui.js`. Classic mounts through its own guarded renderer. `theme-fallback.js` mounts it on the 404 page. Child profile editing no longer contains a per-child theme field. Theme switching leaves active questions/checkpoints intact. Classic history remains separate and unchanged.

The language-to-learn selector offers French and visibly disabled Coming soon entries for Spanish, German, Hindi and Japanese. The Learn French button uses each learning page's existing unfinished-session navigation guard. This is a course selector, not interface translation; instructions remain English. No other language curriculum or release dates are promised.

69 unit tests pass. `tests/browser/themes.mjs` covers all six page surfaces, global continuity across identity/learner changes, course availability labels, French navigation, guarded Classic exit, activity preservation, 320px layouts and failed storage. Auth identity is mocked. Local missing routes are plain text, so QA opens `/404.html`; deployed Cloudflare serves that document for missing routes.

## Contrast regression coverage

Pastel featured cards explicitly reset the original dark-card white heading/body text. Shared muted text, eyebrow labels, footer copy, hero captions and French plan captions use darker colors. `tests/browser/theme-contrast.mjs` measures visible rendered text against opaque ancestor backgrounds on six page surfaces × six themes, using 4.5:1 normal and 3:1 large-text thresholds. It excludes gradients/transparency, SVG and native select rendering; this is a targeted regression test, not a full accessibility certification. Saves findings and a Daily Discovery screenshot in ignored `work/`.

## Daily aggregate usage and owner reports (2026-11-16)

`usage.js` is imported once by the shared theme module and submits fixed page category plus visit-start boolean to `/api/usage`. It never reads auth or child profile state. Tab-local last-page-load timestamp implements approximate 30-minute visits; no visitor ID is generated. Opt-out/GPC/DNT/storage failures skip collection. `usage-privacy.html` discloses counting and provides a device opt-out; footer navigation keeps existing session guards.

`worker/index.js` handles only a bounded same-origin JSON write endpoint; other requests delegate to ASSETS preserving the existing missing-page response. `wrangler.jsonc` uses selective `/api/*` worker-first routing, a USAGE_DB D1 binding and 03:30 UTC cron. D1 stores only per-day/page totals and accepted-report dates, with ~90-day retention. Static files bypass Worker execution when found.

`worker/reporting.js` queries previous India-day totals, optionally calls a service-role-only Supabase aggregate RPC, and sends a fixed-recipient owner email via Resend. Missing registration credentials show unavailable. Missing sender credentials skip email. The RPC is prepared in `scripts/supabase-reporting.sql`, not yet installed. No public stats-read or email-send endpoint exists. No secrets in public code/config; secrets are Cloudflare-only. No actual registration or email provider success is claimed until owner setup. See `DAILY-REPORT-SETUP.md` for exact setup, metrics limitations, quotas and duplicate/missed-run behavior.

## Welcome and activity hub (2026-11-16)

Root `/` now shows adult sign-in or guest exploration first. Guest selection stores only a tab-local `reasonlab-explore=yes` preference; verified adults skip the welcome screen. `/#explore` is the activity hub, `/#languages` is the course picker. They are navigation states, not access controls. Guest learning remains available without login. Supabase identity is still verified by the shared service; errors fall back to explicit guest access. No new redirect parameter or OAuth callback path was introduced.

Hub paths: Language learning → French/course availability; Reasoning & memory → `/kids.html`; Interests & personality → `/discover.html`. The 16+ self-declaration for personality preferences remains in Discovery. Reasoning is labeled practice, not a clinical IQ score. Existing localStorage keys, learner IDs, grades and history are unchanged. Account/profile buttons return to the hub or named activity. Header Activity hub links use existing leave/pause guards; French checkpoints are saved while reasoning/Discovery confirm discarding unfinished responses. Personalization controls sit below the hub content so the first decision remains clear.

Usage now categorizes root as `hub` and `/kids[.html]` as `kids`. Migration `0002_hub_usage.sql` adds `hub_usage` and a union view `usage_totals`; it does not rewrite historical reasoning counts. Worker inserts into fixed allowlisted tables and daily reports query the view. Both tables receive 90-day cleanup. Historical root traffic before this release remains under kids.

`tests/browser/landing.mjs` covers new/returning guests, signed-in hub (mocked), three paths, unavailable languages, navigation guards, age gate, blocked storage and all-theme 320px layout. Existing profile/French/theme/privacy suites now use `/kids.html` for reasoning checks. Contrast coverage includes welcome, hub and course picker.

## Tamil and Kannada beginner courses (2026-11-16)

`/tamil.html` and `/kannada.html` share `indic.js`, `indic-engine.js`, `indic.css` and the original curriculum in `indic-data.js`. The course selector is global; French retains its existing engine and progress. Each new course has 12 lessons grouped into three stages, native-script vocabulary, roman reading aids, picture symbols, meaning checks and guided dialogue. This is a beginner course, not a fluency certification.

Shared adult identity, child slots and themes are reused. Course progress is separate by verified adult/guest, language and learner slot; it remains browser-local. Native voice playback requires a matching device voice; availability is not guaranteed. No microphone recording or speech grading is added for these courses.

Migration `0003_language_usage.sql` adds fixed Tamil/Kannada aggregate counters in `language_usage` and extends `usage_totals` without modifying historical counts. The report retention job cleans this table too. Sender setup remains deferred.

## Reasoning Adventures

`adventures.html`, `adventures.js` and `adventures.css` add four original illustrated puzzle worlds. `adventure-engine.js` implements deterministic, seed-based templates, three difficulty levels, question scoring, bounded summary validation, weekly evidence selection and practice suggestions. The hub reasoning CTA opens this page; the original Kids UI is still available through a guarded link in both directions. Legacy histories remain untouched.

New summary keys derive from the existing account/guest history namespace with `:adventure:<slot>`. Only summaries are persisted, not active answers or memory stimuli. Active work uses a discard guard. Shared adult authentication, profile avatars and global themes are reused. Page counts aggregate under the existing `kids` category, so no database migration is needed.

Evidence is restricted to first completed weekly attempts per period and level, independent of hints/interruption; later retries cannot replace earlier results. Feedback requires two eligible weeks/six answers per area. See `REASONING-ADVENTURES.md` for product thresholds, timing limitations and extension rules.

## My Learning Today, vocabulary review and cloud progress (2026-11-17)

The hub now reads per-learner completion/review summaries through `today-core.js`, showing a next activity and an earned learning garden. `review-core.js` owns trusted vocabulary IDs and bounded schedules; `review.js` owns five-card review sessions and optional locale-matched voice playback. See `LEARNING-TODAY-AND-REVIEW.md`.

Optional adult cloud saving uses `/api/progress`, a new D1 `learning_progress` table, and server verification of Supabase access tokens. `cloud-core.js` projects allowlisted local records; `cloud-sync.js` handles opt-in, revisions/digests, startup hydration and conflicts. `cloud-account.js` exposes consent, save/restore/replace/disable/delete controls. The auth wrapper hydrates opted-in account data before course reads. Personality/Classic/guest/drafts/audio remain outside cloud scope. See `CLOUD-PROGRESS.md` for security boundaries and deletion semantics.

## 2026-11-18 course expansion

French adds append-only curriculum in `french-extra-data.js` (48 lessons, eight stages), integrated through `french-data.js` and eight journey chapters. Kannada extends `indic-data.js` to 24 lessons/six stages; Tamil remains 12. Landing/passport totals derive from curriculum arrays. Lesson scene mappings reuse the original SVG illustration system. Existing lesson objects and vocabulary indices are frozen by `tests/fixtures/course-expansion-baseline.json`; do not regenerate this fixture to hide compatibility changes. `makeExercises` keeps the original six French stages’ distractor pool stable, preserving old seeded drafts. New stages use the expanded pool. Course/review/cloud schemas remain version 1; no migration or database change is required.

## Visual algorithms

The activity hub opens `public/algorithms.html`. The shared theme selector and guest navigation work independently of profile storage. The player in `algorithms.js` renders immutable step snapshots from `algorithm-core.js` as floors, SVG routes, bars or tiles. The exact tour is bounded to seven cities. The player pauses when hidden. Practice input and playback live in memory and never contribute to learner assessments or sync.

The shared player imports public/extra-lessons.js for grid exploration and coin change. Each method returns frame snapshots. Static worked diagrams are embedded in algorithms.html for script-free viewing.

The four homepage cards live in public/index.html. public/landing.js reuses their markup on guest and signed-in visits, applies the selected reasoning learner and handles #today, #explore and #languages. public/home.css scopes the homepage layout.

## Visual Maths

The fifth homepage card opens /maths. public/maths.html and maths.css provide the shared lesson layout. maths.js handles SVG rendering, playback and hash navigation (#sphere, #square, #circle, #pythagoras). maths-model.js contains the pure geometry functions. All calculations run locally without account data or server changes. Sphere estimates use midpoint discs and display the exact volume separately.

The grouped select in maths.html orders the ten lessons. maths.js synchronizes the hash, adjacent links and controls. maths-more.js supplies six additional SVG lessons using the shared drawing helpers and maths-model.js. Dice use exact enumeration. The derivative lesson plays backwards to approach zero gap and hides the undefined secant at zero.

## Simulation directory and usage dashboard

public/catalog.js owns the 18 descriptions, examples, challenges and clean routes. scripts/lessons.mjs runs before serving locally or deploying and generates the directory, sitemap and lesson pages from the existing players. The original /maths and /algorithms hash URLs still work. public/gravity.js supplies vacuum free fall. The daily question rotates by India date.

worker/stats.js validates an existing Supabase session against the user endpoint, requiring the confirmed report owner and matching verified Google identity. Only GET /api/stats can return aggregate rows. public/stats.html is an empty public shell with noindex. The new lab_counts aggregate table is created on demand alongside usage_totals, with the same daily cleanup. Signals share fixed counters and are excluded from page totals. Simulation names, time spent, source classes and browser recurrence are aggregates only. No lesson answers or identifiers are submitted. Public counters are estimates and can be spoofed.

## Visual science

/science is a nine-card gallery. scripts/lessons.mjs generates /science/gravity from scripts/gravity.html and eight other science pages from catalog.js. The science gallery and new players use the same SVG and model functions in public/experiments.js. public/experiment-player.js owns controls, timing and aggregate stats. The gravity race retains its own player. Run node scripts/lessons.mjs before local testing.
