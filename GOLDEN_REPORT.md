# GlobalTiers golden tierlist redesign

This document records the first golden pass. The subsequent cleaner-layout refinement, current screenshots and new measurements are recorded in [REFINEMENT_REPORT.md](REFINEMENT_REPORT.md). Its later results supersede the measurements below for the current review branch.

Implemented from the published `4c71294` on `feat/golden-tierlist` for the existing [GitHub Pages website](https://drax12341.github.io/globaltiers-website/). The supplied tierlist screenshot is the composition reference; the interface uses GlobalTiers branding, its actual eight modes and authoritative public rankings.

## Changes

- Brown-to-espresso backgrounds, pale-gold text and warm gold highlights across navigation, rankings, profiles, comparisons, settings, guides, planner and exported cards. Gold, silver and bronze make the top three immediately recognizable.
- Compact gamemode navigation and a short actual community/testing banner above full-width ranking rows. All three top rows fit in the tested 1440 by 900 opening view. The complete first row fits the tested phone viewports.
- Cached full-body Minecraft portraits, numeric rank, real username/title/region/points and eight stable mode slots. Octagonal tier emblems preserve existing tier colors. Missing placements remain explicitly untested. Body-image failure falls back to the existing avatar without losing player data or actions.
- Professional, consistent secondary surfaces with working profile skins, current/peak tiers, actual points charts, comparison, watchlists, saved views, command palette, public queues, planner, filters, pagination, CSV exports, share links and downloadable profile cards.
- Removed the decorative armory and spinning globe from the rendered interface. Native scrolling and short CSS transitions handle ordinary feedback; GSAP loads only when rows actually move. Profile 3D remains optional, lazy and static at idle. Reduced motion and Performance mode retain complete usable states.
- Preserved backend/Discord integration, scoring, authorization boundaries and production data. No fabricated ranking, partner, achievement, queue activity or extra gamemode was added. The reference's branding, seasonal art and assets were not imported.

## Verification

| Check                                      | Result and scope                                                                                                                                                                                              |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chrome workflows                           | 46/46 integrated checks passed; four affected profile/tooltip/export checks passed again after final card-image correction                                                                                    |
| Firefox / WebKit                           | 30 distinct cases passed across the main run and targeted harness retest; the eight golden-layout checks and eight profile/tooltip/export checks were also rechecked after the final portrait/profile changes |
| Unit tests                                 | 23 passed; existing ranking, feed validation, filtering, CSV, current-card-data and observed-movement invariants retained                                                                                     |
| TypeScript / formatting / production build | Passed; generated `docs/` output refreshed                                                                                                                                                                    |
| Accessibility                              | Unsuppressed axe WCAG 2 A/AA and 2.1 A/AA checks on rankings/profiles, keyboard tabs, mode navigation and tooltip dismissal                                                                                   |
| Responsive geometry                        | 320, 390, 768, 1440 and 2560 CSS pixels: no horizontal page overflow, aligned eight-mode slots, reachable actions and header/portrait clearance                                                               |
| Genuine services                           | Public feed and actual skin textures loaded in the production preview; final live captures and exported PNG are separate from review fixtures                                                                 |

The Firefox/WebKit main run had one test-harness detached-scroll failure before its assertions; the unnecessary scroll was removed while retaining hit tests, and the exact case passed three repetitions. This is not presented as a single clean 30-case run. Full details are in [GOLDEN_BROWSER.md](verification/GOLDEN_BROWSER.md), with summarized results in [checks.json](verification/golden/checks.json).

Visual and browser review caught and corrected oversized navigation artwork, overlapping skin controls, saved-tone application, recent-profile accessible names, portrait/header clearance and an upstream image inconsistency. The public isometric image endpoint returned a default Steve for the live player while its skin texture and full-body endpoint returned the actual custom skin. Leaderboards now use the consistent full-body endpoint; share-card faces are drawn from the same raw texture as the profile viewer. [MCHeads documents these public image endpoints](https://mc-heads.net/).

## Measured loading and lifecycle

The final sample uses isolated headless Chrome 158.0.8127.108 on Windows, a local production preview, genuine public rankings/skin requests, 1440 by 900 CSS pixels and DPR 1. These are laboratory observations, not physical-device or field performance guarantees. Raw records are in [performance.json](verification/golden/performance.json).

| Metric                                                         | Recorded value                                                                                                                             |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Initial JS, consistent Node gzip                               | 81,930 bytes, versus 84,299 in the prior published review build                                                                            |
| CSS, consistent Node gzip                                      | 12,659 bytes, versus 13,374 previously                                                                                                     |
| Initial script modules                                         | Main interface only; no GSAP or skin/Three.js module requested on the unchanged opening rankings                                           |
| Homepage canvases / continuously running decorative animations | 0 / 0                                                                                                                                      |
| Sample LCP / CLS                                               | 1,728ms / 0.0451                                                                                                                           |
| Warm profile lifecycle                                         | Four loaded idle-skin open/close cycles, first warms paths; returned to 0 canvases, 0 open dialogs and 597 page elements after every cycle |
| Browser page errors                                            | 0                                                                                                                                          |

The optional skin viewer and Three.js now form one lazy 517KB minified / approximately 128KB gzip chunk. Vite emits a size advisory for that chunk; it is not part of initial page loading. The repository has no ESLint configuration: strict TypeScript and formatting are reported separately rather than calling Prettier a semantic linter. Old armory/globe helpers and their tests remain historical repository material; the homepage does not mount those renderers.

A separate actual loaded-viewer geometry check at 390 by 844 confirms its canvas ends above the animation controls. The viewer's inline sizing is explicitly constrained so it cannot cover those controls. The capture log retains one cancelled public-feed poll during scripted navigation; page errors remained zero and all required live feed/skin captures completed.

## Screenshots

These are actual production-build captures, not mockups. The `live-*` images contain genuine public data. The captured service has one player, two events and no active queue; the site shows that truth.

![Genuine public rankings](verification/golden/live-desktop.png)

![Actual player profile](verification/golden/live-profile-desktop.png)

The following image uses intercepted, explicitly fictional review players to verify ranking density and all tier colors. Those records are never included in runtime source or generated assets.

![Review fixtures — not published rankings](verification/golden/fixture-desktop.png)

[Phone rankings](verification/golden/live-mobile.png) · [Full page](verification/golden/live-full-page.png) · [Profile card](verification/golden/live-profile-card.png) · [Capture log](verification/golden/capture-check.json)

## Applied skills and remaining limits

The applied design-first, frontend engineering, anti-slop, screenshot, browser verification, animation optimization and independent verification methods are recorded in [SKILL_APPLICATIONS.md](SKILL_APPLICATIONS.md). The design contract is [GOLDEN_DESIGN.md](GOLDEN_DESIGN.md). Actual tools include PowerShell/Node, Git/GitHub, isolated Playwright Chrome/Firefox/WebKit, axe, real screenshot inspection, TypeScript, Vite and Prettier.

No actual Safari, physical phone/thermal test, screen-reader certification, production-traffic vitals or long-session heap certification was performed. Windows Playwright WebKit is an engine check, not Safari. Public images follow the upstream skin service's caching. Recent event samples are not complete career history. No unavailable MCP, paid generation service, custom sculpture or new graphics framework is claimed as used.
