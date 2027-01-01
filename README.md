# GlobalTiers

A rankings-first Minecraft PvP platform, built with React 19, TypeScript and Vite for GitHub Pages. The Golden Arena design preserves the supplied brand artwork, eight gamemodes, tier colors, ranking rules, real profiles and Discord ranking integration.

Production URL: https://drax12341.github.io/globaltiers-website/

Public ranking authority: https://globaltiers-discord-bot.draxion0.chatgpt.site/public/rankings

GitHub Pages publishes the generated `main/docs` directory. The golden redesign was published through [PR #2](https://github.com/drax12341/globaltiers-website/pull/2). Ranking data remains authoritative in the separate Discord service.

## Golden Arena update

See [CHARACTER_REFINEMENT.md](CHARACTER_REFINEMENT.md) for the current authored emotes, shared Minecraft-textured podium, automatic playback and compact hover notes. [ARENA_REPORT.md](ARENA_REPORT.md) records the preceding redesign and genuine tester roster.

![GlobalTiers Golden Arena](verification/arena/refined-stage.png)

- Connected current-leader podium with six authored emotes, Minecraft item actions, click impacts and restrained pointer depth. No custom mace model.
- A single shared animated portrait follows the hovered/focused ranking row; cached imagery remains the static/failure state.
- Real tester cards show assigned modes, region, completed-ticket totals and available/occupied/away states. No return schedule or online presence is invented.
- Profiles emphasize the strongest current placement, retain peaks and provenance, and add Copy name and NameMC actions.
- Automatic character playback, opt-in interface sounds, bounded rendering and offscreen suspension. Performance pauses all effects; device motion preferences soften the automatic clips.

## Product

- Rich tier hover/focus cards show points, recorded peaks, update dates and the latest completed test's Minecraft tester identity when available. Missing provenance is labeled rather than guessed. Touch users can inspect a tier before navigating.
- The community panel includes live queue-based tester availability, mode/region/name filters, recent activity, current leaderboard highlights, Discord events and official player resources. EU, NA and AS are supported throughout.
- Background gamemode artwork slides on hover, genuine live states have gentle green pulses, and the header Performance switch pauses decorative motion while preserving tier details. See [the video update report](VIDEO_UPDATE_REPORT.md).

- Dense overall and gamemode rankings, regional/tier filters, name and `#rank` search, list/tier-board views, sorting, 20-row pagination, CSV export and shareable URL state.
- Device-local watchlists, up to five saved filter views, recent profiles, focus mode and row density. No account or authentication system is added to the static frontend.
- Keyboard search (`/`), command menu (`Ctrl/Cmd K`), accessible mode/profile/guide tab navigation, native dialogs, explicit loading/empty/stale/offline states and reconnect.
- Profiles with current/peak tiers, actual current point distributions, public recent changes, working comparisons, share links and lazily loaded Minecraft skins. Recent event samples are not a complete career history.
- Session-scoped rank/point movement from consecutive complete public snapshots, keyboard/hover tier explanations, and downloadable 1200 by 720 profile PNGs containing current published data. Movement expires after one minute and never treats filtering as a rank change.
- Full-width ranking rows with cached Minecraft body images, metallic gold/silver/bronze top-three finishes, eight aligned mode/tier emblems and explicit untested states. Brown-to-espresso gradients and pale-gold accents are shared by every interface surface.
- A compact default toolbar keeps search and regions visible, with sorting, tier filters, saved views and downloads under Filters & tools. Visible chips disclose active advanced filters. Desktop shortcuts jump to rankings, real activity, the watchlist and guide.
- Short CSS control/dialog transitions, an animated mode indicator and GSAP positional continuity only when ranked rows actually move. Native scrolling stays immediate. Reduced motion is respected live.
- Warm sunlight behind the leaderboard heading and testing banner, metallic podiums and seamless moving reflections on tested tier emblems and selected controls. Visible loops are capped at 16 desktop / 10 mobile / 4 Balanced surfaces, stop offscreen and behind dialogs, pause in hidden tabs, and disable for reduced motion and Performance mode.
- Video-inspired sliding gamemode artwork, mode-colored hover lighting, metallic row glow and navigation underlines. A truthful global ranked-player count stays visible in the header. Three small background star trails pause offscreen and behind dialogs; Balanced uses one, and reduced motion / Performance mode disable them.
- Performance / Balanced / Ultra settings retain the existing stored `off` / `calm` / `full` preference values. The homepage combines a shared three-character renderer, a small CSS trail layer and bounded reflections. Profiles animate through the lightweight shared character layer; Show interactive skin explicitly loads the separate rotation viewer, which remains static at idle and stops when hidden. Performance mode keeps the cached image and disables 3D and trails.
- Public testing queue counts, mode participation and a device-local hypothetical points planner. The planner never changes published tiers.

## Data and integrations

Rank authority stays in the separate Discord service. Current tiers earn overall points; peak tiers do not. Scores remain `HT1 60`, `LT1 40`, `HT2 28`, `LT2 16`, `HT3 10`, `LT3 6`, `HT4 4`, `LT4 3`, `HT5 2`, `LT5 1`. Rank assignment precedes regional/search/tier/watchlist filtering; sorting does not fabricate new positions.

Open visible pages poll every three seconds. The backend separately reconciles registered tier roles in bounded batches. This is near-real-time polling, not a Gateway push guarantee. The public feed excludes Discord member IDs, tokens, evidence and private test rooms. Browser validation rejects malformed nested feeds without crashing the UI.

Fictional players appear only in intercepted browser-test/review scripts. They are never imported into the application or bundled in `docs/`. Live screenshots in `verification/screenshots/` use genuine public service data at capture time.

## Development and verification

Requires Node 24+.

```sh
npm ci
npm run dev
npm test
npm run typecheck
npm run format:check
npm run test:browser
npm run build
```

Local application: http://127.0.0.1:5173/globaltiers-website/

Production preview: `npm run preview -- --port 4173`.

Playwright uses installed Google Chrome on Windows. Set `PLAYWRIGHT_CHROME_PATH` for another executable. The automated suite includes axe-core checks, responsive/keyboard/data workflows and optional-render failure tests. See [INTERACTION_REPORT.md](INTERACTION_REPORT.md) for the latest video-inspired interactions and verification, [SOLAR_REPORT.md](SOLAR_REPORT.md) for the prior sunlight pass, [REFINEMENT_REPORT.md](REFINEMENT_REPORT.md) for the prior layout pass, [GOLDEN_REPORT.md](GOLDEN_REPORT.md) for the first golden pass, and [CONTINUATION_REPORT.md](CONTINUATION_REPORT.md) for the previous release.

Firefox and WebKit have a separate configuration, so the Chrome executable override is not applied to them. To reproduce in PowerShell, install isolated browsers into the ignored workspace directory:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = "$PWD/artifacts/browsers"
node node_modules/@playwright/test/cli.js install firefox webkit
npm.cmd run test:cross-browser
```

WebKit on Windows does not certify Safari or a physical iPhone. See [the cross-browser record](verification/CROSS_BROWSER.md) for the tested engines and scope.

`npm run build` emits `dist/` and a clean generated `docs/` directory, preserving old generated output under ignored `artifacts/`. It does not deploy. Commit both source and `docs/` to the review branch. Do not push main or change Pages settings as part of review preparation.

Useful reproducible tools:

- `scripts/research.mjs` and `scripts/research-deep.mjs`: public reference browser captures.
- `scripts/capture-golden.mjs`: genuine public-data captures plus separately labeled intercepted review fixtures. Default output is ignored `artifacts/golden`; set `GT_CAPTURE_DIR` and `GT_CAPTURE_URL` for production-review evidence.
- `scripts/measure-golden.mjs`: production-preview paint/bundle measurements, homepage animation/module inventory and bounded loaded-profile lifecycle checks.
- `scripts/live-feed-check.mjs`: read-only feed compatibility check.

Earlier armory/globe capture and measurement scripts remain historical tools for the previous release; those visuals are no longer mounted by the website.

## Design and assets

Read [ARENA_DESIGN.md](ARENA_DESIGN.md), [ARENA_REPORT.md](ARENA_REPORT.md), [GOLDEN_REPORT.md](GOLDEN_REPORT.md), and [SKILL_APPLICATIONS.md](SKILL_APPLICATIONS.md). Earlier reference research and release reports remain dated records.

The supplied GlobalTiers logo and existing gamemode icons remain intact; icon/font licenses stay in `public/`. The user-provided tierlist screenshot informs density, hierarchy and scanning patterns. The warm palette, components, copy and GlobalTiers identity are original to this implementation. Source-specific seasonal scenery, partner branding, statistics, assets and extra gamemodes were not imported.

Reference-site screenshots are research evidence under `research/`, excluded from website publication. No reference fonts, models, textures, logos, footage or source code are used in the runtime.

Minecraft skins come from MC-Heads using public Minecraft UUIDs, with graceful image/viewer fallback. This is not an official Minecraft service and is not approved by or associated with Mojang or Microsoft.
