# GlobalTiers

A rankings-first Minecraft PvP platform, built with React 19, TypeScript and Vite for GitHub Pages. The Obsidian Circuit overhaul preserves the supplied brand artwork, eight gamemodes, tier colors, ranking rules, real profiles and Discord ranking integration.

Production URL: https://drax12341.github.io/globaltiers-website/

Public ranking authority: https://globaltiers-discord-bot.draxion0.chatgpt.site/public/rankings

The overhaul is on the review branch `feat/flagship-arena`. Pushing this branch does not update the production site. Pages publishes `main/docs` after a separately authorized merge.

## Product

- Dense overall and gamemode rankings, regional/tier filters, name and `#rank` search, list/tier-board views, sorting, 20-row pagination, CSV export and shareable URL state.
- Device-local watchlists, up to five saved filter views, recent profiles, focus mode and row density. No account or authentication system is added to the static frontend.
- Keyboard search (`/`), command menu (`Ctrl/Cmd K`), accessible mode/profile/guide tab navigation, native dialogs, explicit loading/empty/stale/offline states and reconnect.
- Profiles with current/peak tiers, actual current point distributions, public recent changes, working comparisons, share links and lazily loaded Minecraft skins. Recent event samples are not a complete career history.
- Session-scoped rank/point movement from consecutive complete public snapshots, keyboard/hover tier explanations, and downloadable 1200 by 720 profile PNGs containing current published data. Movement expires after one minute and never treats filtering as a rank change.
- An original procedural Three.js armory: faceted crystal crest, sword, axe, mace and potion forms, metallic studio lighting, a Fresnel core, shader floor and sparse deterministic particles. Mode accents reuse the ranking model. Nine local stills support lightweight or failed-rendering states.
- GSAP positional row continuity, measured active-mode indicator, restrained ScrollTrigger reveals and a single Lenis wheel-scroll owner. Native table/dialog/touch input remains available.
- Performance / Balanced / Ultra graphics settings retain the existing stored `off` / `calm` / `full` preference values. Reduced motion is respected live. The armory and skin loops stop when hidden or offscreen; idle skins use demand rendering. Performance mode avoids optional WebGL imports.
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

Playwright uses installed Google Chrome on Windows. Set `PLAYWRIGHT_CHROME_PATH` for another executable. The automated suite includes axe-core checks, responsive/keyboard/data workflows and optional-render failure tests. See [CONTINUATION_REPORT.md](CONTINUATION_REPORT.md) for the latest results and [OVERHAUL_REPORT.md](OVERHAUL_REPORT.md) for the original overhaul.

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
- `scripts/capture-flagship.mjs`: intercepted test-only screens and clean original scene posters.
- `scripts/capture-live.mjs`: real-service local production captures.
- `scripts/measure-flagship.mjs`: local production timing, bundle and renderer measurements.
- `scripts/live-feed-check.mjs`: read-only feed compatibility check.
- `scripts/measure-continuation.mjs`: actual renderer cadence and bounded model/profile resource cycling in the local production build.
- `scripts/capture-continuation.mjs`: genuine public-data screenshots and an exported profile card, saved separately from the original evidence.

## Design and assets

Read [DESIGN.md](DESIGN.md), [DESIGN_RESEARCH.md](DESIGN_RESEARCH.md), and [OVERHAUL_REPORT.md](OVERHAUL_REPORT.md).

The original supplied GlobalTiers logo is unchanged. Existing mode icon provenance remains in `public/icons/SOURCES.txt`; self-hosted fonts retain their OFL licenses. The regional Earth uses locally hosted public-domain Natural Earth coastlines (`public/data/SOURCES.txt`) and Canvas 2D; it is not misrepresented as a WebGPU globe. The armory's meshes, GLSL and posters are original project work; see `public/scene/SOURCES.md`.

Reference-site screenshots are research evidence under `research/`, excluded from website publication. No reference fonts, models, textures, logos, footage or source code are used in the runtime.

Minecraft skins come from MC-Heads using public Minecraft UUIDs, with graceful image/viewer fallback. This is not an official Minecraft service and is not approved by or associated with Mojang or Microsoft.
