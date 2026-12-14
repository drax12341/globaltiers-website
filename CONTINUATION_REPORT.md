# GlobalTiers continuation

Continued on `feat/flagship-arena` from the already published `df53f03aa6b4cab65390dce8cd8554108451831c`. [Pull request #1](https://github.com/drax12341/globaltiers-website/pull/1) remains the review handoff. The prior project audit, thirteen-site reference research, original armory, design system and working features were retained. Main, production data and deployment were not changed.

## Added and refined

- **Observed ranking changes:** compare consecutive complete public snapshots in the selected mode before search, region, tier, watchlist or alternate sorting. Up/down positions and signed point deltas are truthful session observations, expire after one minute, reset on mode changes and do not invent changes for initial/new players. Identical polling does not extend an old observation. Keyboard-accessible explanations state the scope; this is not fabricated career history.
- **Tier explanations:** reusable hover and keyboard tooltips describe tier points and mode actions. Escape dismisses the tooltip before the surrounding profile. The tooltip preserves existing description associations, remains available while hovered, tracks focused scrolling and uses a measured native top-layer popover to avoid animated-dialog coordinate offsets. Tests require it to stay within the phone viewport and beside its actual badge.
- **Shareable profile images:** an explicit download produces an original 1200 by 720 PNG with supplied branding, current public username/region/title/points, eight current placements, existing tier inks, capture date and a real profile link. Missing modes remain “Not tested.” The renderer loads only on request, survives unavailable avatars, prevents duplicate operations and avoids completing downloads after unmount. It introduces no upload or storage service.
- **Render cadence:** deadline-based pacing avoids threshold drift on 60/120/144/165 Hz schedules. Desktop scenes target at most 60 render updates/sec and narrow scenes 30. Resume resets integration time; telemetry is published at most once per second rather than creating objects and writing render statistics every frame.
- **Accessible action names:** search, Discord, export/share, participation and focus controls now retain their visible words/counts in accessible names. Adjacent labels have literal spaces. No axe rule was disabled.
- **Broader browser verification:** dedicated Firefox/WebKit configuration, representative feature and failure checks, real arena rendering, live reduced motion, narrow eight-mode rows, keyboard workflows and the new continuation features. Browser binaries stay in ignored workspace artifacts.

The existing custom graphics remain the bounded procedural Three.js armory with metallic materials, studio lighting, offline-baked reflection, Fresnel crystal, shader floor, deterministic dust and mode posters. GSAP row continuity and lower-section ScrollTrigger/Lenis motion remain intact. No additional scene, library or decorative page-wide effect was needed for these improvements.

## Verification

| Gate                          | Result and scope                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chrome workflows              | 42 passed in 114.1 seconds; no failures, retries or skipped cases in the final run                                                                           |
| Firefox/WebKit                | 14 representative checks plus 8 new-feature checks passed; Firefox 159.0 and Playwright WebKit 27.2 on Windows                                               |
| Unit tests                    | 23 passed, including complete-snapshot movement, current-data card contents and 30/60 render cadence across four display schedules                           |
| Strict TypeScript             | Passed, including unused locals/parameters                                                                                                                   |
| Formatting                    | Source, tests, scripts, both browser configurations and reports passed Prettier checks                                                                       |
| Production build              | Passed; generated `dist/` and `docs/` output refreshed                                                                                                       |
| Accessibility                 | Unsuppressed axe WCAG 2 A/AA and 2.1 A/AA scans passed at desktop/phone viewports in Firefox/WebKit; Chrome suite also covers profile/keyboard flows         |
| Graphics and failure handling | Actual arena rendering with baked reflection passed in all three engines; pause, live reduced motion, Performance mode and lazy-import failure remain usable |
| Live public services          | One real player, two public events, no active queues; zero page errors and failed requests in the final production capture; valid exported PNG               |
| Independent review            | Verified source invariants and the new features; reproduced and checked the tooltip positioning defect in three engines                                      |

Reproduction and scope are recorded in [CROSS_BROWSER.md](verification/CROSS_BROWSER.md). Summary counts are in [checks.json](verification/continuation/checks.json). The repository has no ESLint configuration; formatting is not presented as semantic linting. The existing Chrome suite still covers 320–2560px layouts, real ranking rules, search/export/watchlist/compare/planner flows, deep links, malformed feeds and graphics failures. No test fixture is shipped in the application.

## Production performance sample

Measurements use isolated headless Chrome 158.0.8127.108 on Windows, the local production preview, DPR 1 and an intercepted one-player feed. A generated valid 64 by 64 PNG is a test skin, not a fictional published player. Actual renderer counts are observed at one-second telemetry boundaries over approximately five seconds. These are rendering-update counts, not GPU timestamp queries, field vitals or physical-phone measurements.

| Metric                                | Recorded result                                                                                                                                                         |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop armory, 1440 by 1000 viewport | 300 renders / 5.022 seconds: **59.7 render updates/sec**                                                                                                                |
| Narrow armory, 390 by 844 viewport    | 153 renders / 5.097 seconds: **30.0 render updates/sec**                                                                                                                |
| Overall armory resources              | 33 draw calls, 562 triangles, 33 geometries, one reflection texture                                                                                                     |
| Repeated lifecycle                    | 90 mode switches and 30 profile opens, each awaited until the actual 3D skin canvas was ready; first round warms paths                                                  |
| After each model/profile cycle        | Returned to two page canvases, zero open dialogs, 1,136 DOM nodes and 358 event listeners; armory geometry/texture counts stayed at 33/1                                |
| Pause/offscreen                       | Running state false and published renderer counters unchanged across each 2.2-second observation                                                                        |
| JavaScript heap after forced GC       | Warm baseline 8.36 MiB; peak 10.28 MiB; final after ten seconds idle 10.00 MiB. This increased during the sample and does **not** establish long-session heap stability |
| Browser page errors                   | Zero                                                                                                                                                                    |

Bundle sizes use consistent Node gzip, so they can be compared with the prior recorded review build:

| Asset                                | Prior review           | Current      | Implication                                                                  |
| ------------------------------------ | ---------------------- | ------------ | ---------------------------------------------------------------------------- |
| Initial JS                           | 82,308 bytes           | 84,299 bytes | +1,991 bytes / 2.4% for the continuation                                     |
| CSS                                  | 13,093 bytes           | 13,374 bytes | +281 bytes; still 47.7% below the original pre-overhaul 25,552-byte baseline |
| Lazy armory                          | 3,769 bytes            | 4,019 bytes  | Includes corrected cadence and low-frequency telemetry                       |
| On-demand profile-card renderer      | Absent                 | 1,451 bytes  | Requested only when downloading a card                                       |
| Shared Three.js / skin-specific code | 118,469 / 14,626 bytes | Unchanged    | No second 3D runtime                                                         |

Raw evidence and the full sequence are in [performance.json](verification/continuation/performance.json). The separately preserved [fallback-profile sample](verification/continuation/performance-fallback-profile.json) intentionally fails avatar requests; it supplements the loaded-viewer run rather than substituting for it. Finite resource snapshots and forced collection do not certify every GPU allocation or the absence of long-session leaks. The original LCP/CLS and cold-shader samples remain dated evidence in the earlier report; they were not relabeled as fresh measurements here.

## Public-data captures

The captures in [verification/continuation](verification/continuation) come from an unintercepted local production preview using the genuine public rankings and MC-Heads. Test fixtures remain confined to scripts/tests and are excluded from application assets. The captured service has one player, two recent events and no active queue; the interface presents that data without filling it with fictional activity.

![Current public rankings](verification/continuation/desktop-live.png)

![Downloaded current-data profile card](verification/continuation/profile-card-live.png)

[Phone rankings](verification/continuation/mobile-live.png) · [Keyboard tier tooltip](verification/continuation/profile-tooltip-live.png) · [Live check](verification/continuation/live-check.json)

## Skills, tools and boundaries

The installed requested skills and their applied/adapted methods remain documented in [SKILL_APPLICATIONS.md](SKILL_APPLICATIONS.md). This continuation used PowerShell, Python for focused local editing, Node, Git, the GitHub connector, installed Chrome, isolated Playwright Firefox/WebKit, Chrome DevTools Protocol, axe-core, strict TypeScript, Vite, Prettier, actual screenshot inspection and independent failure-first review. The tooltip top-layer implementation was checked against [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using).

The optional tool limitations from the original report remain: no Chrome DevTools MCP, Context7, Figma, Spline or Spector.js session; Blender could not connect. Procedural geometry and Playwright/CDP provided the available local alternatives. WebGPU/R3F and additional globe/postprocessing engines were deliberately not added to the existing shared Three.js stack. That decision is not a claim that those optional technologies were implemented.

Remaining unverified scope: actual Safari on macOS/iOS, physical mobile/thermal behavior, screen-reader certification, production traffic vitals, GPU timestamp queries and long-session heap stability. Available recent events are not complete historical data, so career graphs, achievement histories and live-match statistics were not fabricated. Authentication, ranking rules, Discord authorization and backend data were preserved. Generated `docs/` output is prepared for review; no production deployment occurred.

Earlier implementation, design and research evidence: [original report](OVERHAUL_REPORT.md), [design system](DESIGN.md), [reference analysis](DESIGN_RESEARCH.md).
