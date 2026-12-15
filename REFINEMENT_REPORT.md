# GlobalTiers - cleaner golden tierlist refinement

Continued the existing `feat/golden-tierlist` branch and [PR #2](https://github.com/drax12341/globaltiers-website/pull/2). This pass follows the user's repeated tierlist screenshot and brown, pale-gold and glowing-gold direction. It refines the existing implementation rather than restarting the project or replacing its framework.

## Implemented

- **Rankings first:** a shorter title area and testing banner, larger player names, quieter ordinary rows and distinct gold/silver/bronze podium finishes. Desktop rows are 108px for the podium and 88px for other players, with standing Minecraft portraits and eight aligned tier slots. Visible mode headings make the tier columns easier to scan; missing placements stay untested.
- **Cleaner controls:** search and regions remain visible. Filters & tools reveals sorting, tier filters, density, downloads and saved views. Closing it retains state and visible chips disclose active advanced filters. A desktop shortcut rail operates actual rankings, public activity, watchlist and guide actions. Gamemode tier boards retain existing data and use explicit HT/LT lane labels and honest empty states.
- **Compact profiles:** cached skin imagery and the player's real summary precede eight compact tier rows. All eight tier rows fit inside the tested 320x780 and 390x844 default profile dialogs. Show interactive skin explicitly activates the existing lazy 3D viewer; hiding it releases the viewer. Failed images preserve tiers, points and actions. Performance mode keeps the cached image and disables 3D.
- **Consistent motion:** finite control/dialog feedback, animated mode selection and existing conditional GSAP row continuity. Inputs remain immediate, scrolling native and reduced motion supported. The homepage has no decorative renderer or continuously running background animation. No sculpture, copied holiday scenery or new graphical runtime was added.
- **Preserved functionality:** authoritative scoring, all eight modes, real players and Discord service integration; search, region/tier filters, sorting, pagination, watchlists, comparisons, saved views, command palette, public queues, planner, sharing, CSV and actual-data profile PNGs. No production service, authentication rule or database was changed.

## Verification

The first Chrome run found a redundant `aria-label` on the visible mode-heading span. It was removed, with no axe suppression, and the affected checks rerun. WebKit also exposed pending/visible background shortcut help consuming the guide dialog's Escape key. Tooltip targets now respect the active native modal, opening a modal cancels background help, and valid in-dialog tooltips retain their own Escape behavior. The regression explicitly opens the guide from a visible tooltip and requires one Escape to close the guide. Detailed browser scope, counts and limitations are in [BROWSER_QA.md](verification/refined/BROWSER_QA.md). The unit suite, strict TypeScript, formatter, production build and generated-asset fixture-name scan passed. There is no configured ESLint suite; formatting is reported separately.

New evidence is under [verification/refined](verification/refined), leaving the first-pass [golden report](GOLDEN_REPORT.md) and its measured artifacts intact as historical records. The latest production preview captures use genuine public service data. Intercepted populated fixtures are explicitly labeled and never imported into runtime source or generated assets.

| Check                                        | Result                                                                                                                           |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Chrome workflows                             | 50 distinct checks ultimately passed across the complete run and affected reruns; initial 48/50 exposed the heading-label defect |
| Firefox / WebKit                             | 38 cases ultimately passed across the complete run and affected reruns; initial 37/38 exposed the WebKit tooltip defect          |
| Final tooltip / guide / accessibility subset | 9/9 passed across all three engines after the tooltip fix                                                                        |
| Unit suite                                   | 23 passed, including four retained tests for retired graphical helpers                                                           |
| TypeScript / formatter / production build    | Passed; generated `docs/` output refreshed                                                                                       |
| Responsive / accessibility                   | Five-width ranking geometry, 320/390 compact profiles, keyboard flows and unsuppressed axe AA                                    |
| Genuine public capture                       | One actual player, two events, no queues; zero page errors and zero failed requests in the final capture                         |

These are complete runs plus targeted corrections, not a claim of one clean final 50-case or 38-case run. [checks.json](verification/refined/checks.json) retains exact commands and failure history.

## Measured loading and lifecycle

Isolated headless Chrome 158.0.8127.108 on Windows, local production preview, genuine public feed and skin requests, 1440x900 DPR1. These are one laboratory paint sample and bounded loaded-viewer cycles, with raw records in [performance.json](verification/refined/performance.json).

| Metric                                    | Recorded value                                                           |
| ----------------------------------------- | ------------------------------------------------------------------------ |
| Initial JS / CSS, consistent Node gzip    | 82,687 / 14,383 bytes                                                    |
| Opening script modules                    | Main interface only; neither GSAP nor skin/Three.js module requested     |
| Homepage canvases / infinite animations   | 0 / 0                                                                    |
| Default opened profile                    | 0 canvases; no skin-viewer module requested before activation            |
| Sample LCP / CLS                          | 1,696ms / 0.0588                                                         |
| Initial observed long tasks               | None in this sample                                                      |
| Four loaded idle-viewer open/close cycles | Every cycle returned to 0 canvases, 0 open dialogs and 641 page elements |
| Mobile activated viewer                   | Actual loaded canvas ends above animation controls at 390x844            |
| Page errors during measurement            | 0                                                                        |

Initial JS and CSS are slightly larger than the first golden pass (81,930 and 12,659 gzip bytes). The new default profile avoids requesting the optional 127,877-byte gzip skin/Three.js module until explicitly activated; this is a loading-policy improvement, not a claim that the initial bundle became smaller. The final [capture log](verification/refined/capture-check.json) records genuine feed counts and separates live images from review fixtures. Captures wait for image decoding and settle finite transitions; they are browser output, not mockups.

## Current screenshots

Actual public rankings:

![Genuine public rankings](verification/refined/live-desktop.png)

Populated composition check using fictional intercepted review fixtures only:

![Review fixtures only - not published rankings](verification/refined/fixture-desktop.png)

[Phone rankings](verification/refined/live-mobile.png) | [Phone profile](verification/refined/live-profile.png) | [Desktop profile](verification/refined/live-profile-desktop.png) | [Advanced tools](verification/refined/live-tools.png) | [Mace tier board](verification/refined/live-mace-board.png) | [1920px view](verification/refined/live-wide.png) | [Full page](verification/refined/live-full-page.png) | [Actual profile card](verification/refined/live-profile-card.png)

## Skills, tools and limits

Applied installed design-first, frontend engineering, anti-slop audit, animation optimization, screenshot verification and independent regression methods. Concrete applications are recorded in [SKILL_APPLICATIONS.md](SKILL_APPLICATIONS.md); the current composition and responsive rules are in [GOLDEN_DESIGN.md](GOLDEN_DESIGN.md). Tools used include PowerShell/Node, Git/GitHub, isolated Playwright Chrome/Firefox/WebKit, axe, screenshot inspection, TypeScript, Vite and Prettier.

The optional skin-viewer/Three.js chunk remains approximately 517KB minified and emits Vite's size advisory. It is deferred until explicit activation, including when a profile is opened through a deep link. External skin images remain subject to upstream caching. Public recent events are not complete career history. No physical-device/thermal, actual Safari, screen-reader certification, production field vitals, GPU timestamp or long-session heap claim is made. Local paint samples are laboratory observations, not a 60 FPS guarantee.

The review branch and generated `docs/` output are ready for review. PR #2 has not been merged or published; the existing live Pages site remains on main until separate production publication is authorized.
