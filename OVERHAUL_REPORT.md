# GlobalTiers flagship overhaul

Implemented on `feat/flagship-arena`, based on `0c336b7548bbd6ac9b2d37db9a5120b96ad23748`. Prepared for GitHub review; production was not deployed and main was not changed.

This document records the initial implementation sample at `df53f03`. Subsequent work and current verification are in [CONTINUATION_REPORT.md](CONTINUATION_REPORT.md), including Firefox/WebKit coverage, observed rank changes, profile-card downloads and renderer measurements. The original measurements below are retained as historical evidence.

## What changed

- Rebuilt the shared interface around an obsidian/ivory/gold system with the supplied GlobalTiers artwork, original tier colors and Minecraft mode identities intact. Removed five competing old visual layers, oversized background geography, duplicate light planes, and decorative row sweeps. Source CSS is separated into interface, dialog, competitive-tool and responsive responsibilities and consistently formatted.
- Kept rankings as the landing content. An actual first result fits the initial 1440 × 900, 390 × 844 and 320 × 780 viewports. Rows stay dense, with metallic first-place detail, readable identity, current tiers, region, points and watch/compare actions. Eight-mode rows are tested at 320px with each tier button unobstructed.
- Preserved all working search, rank lookup, filtering, alternate sorts, tier-board/list layout, pagination, CSV export, URL sharing, command palette, comparison, watchlist, saved-view, focus, density, planner and public queue flows. Empty local-history scaffolding is omitted until a profile has actually been viewed.
- Redesigned profiles with a real current-points distribution, compact current/peak tier breakdown, explicitly scoped recent changes, and a stable 3D skin stage. Idle is static. Walk/Spin are opt-in, live reduced motion suspends them, and keyboard turn/reset supplements drag. Performance mode uses the real avatar without loading the skin renderer.
- Fixed malformed nested-feed handling, deep-link loading versus missing profiles, initial activity connection status, pagination after a live dataset shrink, command focus-timeout cleanup, keyboard profile/guide tabs, mobile region/tier overlap and long-name comparison clipping.
- Extracted ranking rows and the skin renderer into focused modules. Removed unused imports and enabled TypeScript unused-local/parameter checks.

## Original graphics

`src/graphics/ArenaCanvas.tsx` authors a crystal crest, crossed swords, sword, axe, mace and potion forms on a stepped octagonal plinth. The eight gamemodes keep their established accents. Sword/SMP/UHC share a coherent sword form with their own material accents; the design does not pretend there are nine unrelated models.

The armory uses Three.js **r156.1 WebGLRenderer**, PBR metal/roughness and clearcoat materials, key/fill/rim lighting, a custom Fresnel crystal core, a derivative-antialiased procedural floor shader, and 72 deterministic dust points. Pointer orientation is locally normalized and damped. All controls remain normal HTML. The existing regional Earth is Canvas 2D with Natural Earth coastlines; it is not described as WebGPU.

The studio reflection is baked offline from the installed MIT Three.js `RoomEnvironment`. A **92,976-byte** local compressed half-float atlas replaces visitor-side PMREM generation. It is loaded asynchronously only with the armory. If decoding or loading fails, direct lights retain a usable scene. Nine lightweight stills are clean browser renders of the original models; capture hides all HTML overlays, so no baked button or label masquerades as an interactive control. The original source and poster-generation scripts are included.

Optional graphics have a narrow React error boundary. Chunk failure, context loss, unavailable reflection, or Performance mode leaves the ranking interface usable. Controls disappear when no functioning canvas exists. GPU resources, loaded textures, observers, event handlers, animation frames and skin resources have explicit teardown. Pixel ratio is capped at 1.6 for the arena, 1.25 in narrow scenes and 1.5 for skins; the arena targets at most 60 render updates/sec, or 30 in narrow scenes. Offscreen/hidden/paused/reduced-motion scenes stop continuous work.

## Motion

GSAP supplies finite timelines, `power3.out` transitions and keyed row-position continuity. UUID keyed rows remain mounted through ordinary polls; identical feeds do not replay decorative entrances. CSS handles immediate hover/focus/active feedback and the measured mode indicator. ScrollTrigger is limited to lower supporting-section reveals. Lenis is the sole smooth-scroll engine, uses the GSAP ticker, preserves native touch/table/dialog behavior and is destroyed when disabled or an important application dialog opens. There is no pinned scroll narrative or graphics loading gate in front of rankings.

Graphics preferences preserve existing stored values: **Ultra / Full experience**, **Balanced / Keep it calm**, **Performance / Effects off**. OS reduced-motion changes apply live. The 3D scene, skin viewer and CSS each follow that policy.

## Data and architecture boundaries

The audited frontend remains React 19 + TypeScript + Vite with the existing GitHub Pages base path and generated `docs/`. The public authority is the separate Discord worker's `GET /public/rankings`; the local Java bot and unused Next scaffold were not rewritten. No authentication, database schema, ranking rules, Discord commands, roles, secrets, private evidence or production records were changed.

Current tiers still sum to overall points; peaks do not. Scores remain `60,40,28,16,10,6,4,3,2,1` across `HT1…LT5`. Global rank is assigned before region/search/watchlist/tier filtering. Alternate sort preserves that rank. The backend publishes at most 50 recent public events; no full-career chart, fabricated achievement, invented rank delta or lifetime history is inferred. Queue values remain tester slots, not a claim about unique staff.

The real feed returned HTTP 200 and passed the stricter validator during the final check: **1 published player, 2 public events, 0 queue groups** at that moment. Live screenshots show that real state. Richer sample players exist solely in intercepted browser fixtures and review scripts; source/build searches found none of their names in shipped bundles.

## Verification

| Check                           | Result and scope                                                                                                                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests                      | 18 passed, including rank/points/filter/export invariants and malformed-feed regressions                                                                                                  |
| Browser tests                   | 38 passed: original 29 workflows plus 9 focused regression/failure checks                                                                                                                 |
| TypeScript                      | Passed; unused locals/parameters are now checked                                                                                                                                          |
| Formatting                      | `npm run format:check` passed                                                                                                                                                             |
| Production build                | `npm run build` passed; fresh `dist/` and `docs/` output generated                                                                                                                        |
| Accessibility                   | Existing axe-core WCAG AA checks passed on desktop, phone rankings and profile flows; keyboard tabs, mode arrows/Home/End, search, commands, dialog dismissal and skin rotation exercised |
| Viewports                       | No horizontal page overflow at 320, 390, 768, 1024, 1920 and 2560 CSS pixels; initial-result placement separately tested at 320/390/1440                                                  |
| Real-service production preview | Ranking feed and MC-Heads skin loaded; zero page errors and zero failed requests in the final capture                                                                                     |
| Failure paths                   | Optional module failure, context loss, unavailable atlas, feed failure/reconnect and Performance mode preserve the application                                                            |
| Renderer lifecycle              | Pause/resume, offscreen suspension, live reduced motion and keyboard controls exercised in actual Chrome                                                                                  |
| Independence                    | A separate reviewer audited architecture and reproduced mobile overlap, comparison clipping and optional-import crash; regression tests now cover the fixes                               |
| Git hygiene                     | Baseline working tree was clean. Main/production remain unchanged; only the website review branch is published                                                                            |

The test runner emits an environment-only `NO_COLOR` / `FORCE_COLOR` warning; it is not a browser application warning. This repository does not have an ESLint configuration. Formatting, strict TypeScript, unit tests, real browser checks and production build are reported separately rather than calling a formatter a semantic linter.

## Measured performance

Measurements use isolated **headless Chrome 158.0.8127.108**, Windows, **Intel UHD Graphics through ANGLE Direct3D11**, a local production preview, 1440 × 1000 CSS pixels at DPR 1 and an intercepted empty feed. They are laboratory samples, not deployed Core Web Vitals or real-phone benchmarks. Raw evidence is in [verification/performance.json](verification/performance.json), [bundle-comparison.json](verification/bundle-comparison.json) and [viewports.json](verification/viewports.json).

| Metric                                          | Observed value                                                                                                                                    |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial JS, consistent Node gzip                | 79,984 → **82,308 bytes**, +2.9%                                                                                                                  |
| CSS, uncompressed                               | 110,910 → **61,228 bytes**, −44.8%                                                                                                                |
| CSS, consistent Node gzip                       | 25,552 → **13,093 bytes**, −48.8%                                                                                                                 |
| Lazy armory code, consistent Node gzip          | **3,769 bytes**, plus shared Three.js                                                                                                             |
| Shared Three.js, consistent Node gzip           | **118,469 bytes**; reused by skinview3d                                                                                                           |
| Lazy skin-specific code, consistent Node gzip   | **14,626 bytes**                                                                                                                                  |
| Lazy motion module / GSAP, consistent Node gzip | **23,696 / 27,199 bytes**                                                                                                                         |
| Visible overall armory                          | **33 draw calls, 562 triangles**, 648 × 328 drawing buffer in this sample                                                                         |
| Warm browser rAF intervals, 90 samples          | **6.1ms median / 6.2ms p95** with the scene visible; these reflect browser frame scheduling, not GPU render duration or a 164 FPS rendering claim |
| Offscreen continuous rendering                  | **false**                                                                                                                                         |
| Sample LCP / CLS                                | **1,324ms / 0.00368**                                                                                                                             |
| Largest sampled startup long task               | **303ms** after baking; a comparable prior runtime-PMREM sample was 472ms                                                                         |

Initial shader compilation still produces a measurable cold-start task. Baking removes runtime reflection convolution and reduced the observed largest task, but does not establish a universal percentage improvement or zero-jank guarantee. The poster remains visible during initialization and rankings do not wait for it. No shader GPU timing, sustained memory-leak benchmark, thermal test or physical mobile-device frame budget was measured. Quality settings and bounded rendering are fallbacks, not a claim that every device maintains 60 FPS.

## Skills and tools actually used

The requested global skill files were reviewed. See [SKILL_APPLICATIONS.md](SKILL_APPLICATIONS.md) for what was applied, adapted, or deliberately not used. Core active methods were reference-led composition, removal-first design audit, original asset boundaries, semantic reusable components, GSAP ownership/cleanup, bounded Three.js shaders/materials/lighting, animation lifecycle control, screenshot verification, performance measurement and independent failure-first review.

Actual tools: PowerShell/Node, Git, the GitHub connector, web browsing, isolated Playwright/Chrome, Chrome DevTools Protocol performance metrics through Playwright, axe-core, TypeScript, Vite and Prettier. All thirteen public reference sites were visited, including deeper interactive checks where needed. [DESIGN_RESEARCH.md](DESIGN_RESEARCH.md) records observations separately from inferences and includes 41 review screenshots outside the deployment assets.

Chrome DevTools MCP, Context7, Figma and Spline were not exposed. Spector.js was not installed or used. Blender's status tool was available but could not connect to a running Blender server; no user's Blender scene was changed. The required work continued with original procedural browser geometry. No paid generation service was used.

## Originality and design audit

**Clear with low-risk similarities in the checked new-work scope.** Dark surfaces, a large condensed display, material lighting, fades and shared active indicators are general visual grammar. GlobalTiers retains its own brand, Minecraft data, ranking-first structure, palette, copy, models and shaders. No Igloo terrain, Lusion sculpture, Zentry brand/type/footage, KPR console/characters, Active Theory ring, Bruno vehicle world, Noomo environment, Raycast red diagonals, Vercel triangle, Apple products or Lando helmet/lime identity appears in runtime assets.

The high-impact design corrections were removal of decorative layer stacking, restoration of rankings above the showcase, omission of empty recent-history scaffolding, preservation of dense rows, and moving visual cost into one bounded subject. Controls and real current data have priority. Reference-brand/fixture-name scans of the built JavaScript found no matches. Existing logo/icon/font provenance was preserved; that is not a new legal certification of pre-existing assets or the repository's entire history. A pixel-complete stitched film of every reference and a full historical asset-ownership audit were outside the verified scope.

## Screenshots and remaining limits

These are real headless-browser captures of the local production build with genuine public rankings. A phone-sized viewport is not a physical-device test.

![Desktop with real rankings](verification/screenshots/desktop-live.png)

![Original armory models](verification/screenshots/armory-models.png)

![Profile using a real Minecraft skin](verification/screenshots/profile-live.png)

[Phone-sized capture](verification/screenshots/mobile-live.png) · [Armory in context](verification/screenshots/armory-live.png) · [Reference research](DESIGN_RESEARCH.md)

Production deployment, assistive-technology certification, Safari/Firefox/device testing, production traffic performance, complete career history, backend load testing and a WebGPU migration were not performed. The public feed currently has little data; the product intentionally shows that truth. Merge/deployment remain separate from this GitHub review handoff.
