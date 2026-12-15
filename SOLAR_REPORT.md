# Sunlight and seamless gold reflections

Historical sunlight pass. The later video-inspired hover behavior, current counter and star trails are recorded in [INTERACTION_REPORT.md](INTERACTION_REPORT.md).

Continues the published gold theme from `d72f260`. Immediate publication is authorized by the user's latest instruction.

- Placed a warm light source and soft ray fan behind the leaderboard heading, plus a clipped sunlight reflection in the official testing banner. The light stays behind content and does not intercept input. Existing rankings, tiers, player data and skin features remain intact.
- Replaced the previous one-shot sweep with a moving 6.8-second CSS cycle. The reflection crosses its surface, fades fully outside it and resets while invisible. Phase offsets spread the highlights across tier icons, podium plates and selected controls; ordinary untested modes remain quiet.
- A shared visibility owner admits up to 16 desktop / 10 mobile surfaces, or four slower 10-second cycles in Balanced mode. It preserves active animation objects through unchanged feed polls, stops offscreen/background-dialog effects, pauses hidden-tab cycles and disables them for reduced motion and Performance mode. No JavaScript frame loop, recurring timer or new rendering dependency was added.

## Verification

Chrome passed **15/15** focused production-preview checks in 47.9 seconds. The animation test samples actual rendered transforms and opacity during the browser timeline: the light moves between two visible positions and is invisible at both sides of the reset. It also checks that the same animation survives an unchanged public-feed poll. Other checks cover offscreen cancellation, quality budgets, live motion preferences, modal isolation, mobile geometry, accessible tooltips, real-data sharing and existing ranking workflows. No axe rule was suppressed.

The 23-unit suite, strict TypeScript, formatter and production build passed. Browser-test fixtures and genuine public-service captures remain separate; no fictional player is bundled or written to production.

Firefox and WebKit passed **10/10** selected production-preview cases in 55.8 seconds: cycle movement/reset, poll continuity, live motion preferences, modal isolation, mobile budget, five-width ranking geometry and unsuppressed ranking/profile axe AA in each engine. Exact commands and scope are recorded in [checks.json](verification/solar/checks.json).

The genuine local production sample measured **eight active visible reflections at the top, two near the footer, and eight after returning**, with **zero offscreen active effects** in all three samples. Four explicitly loaded skin-viewer open/close cycles returned to zero canvases, zero open dialogs and 641 page elements each time. Default profiles still requested no 3D module. Initial JS/CSS are 83,625 / 16,024 bytes gzip; one paint sample recorded LCP 2,372ms, CLS 0.0588 and no observed long tasks. These are laboratory observations rather than field or frame-rate guarantees. [Raw measurements](verification/solar/performance.json).

A separate real-tab-switch probe found that this headless Chrome environment kept both pages visible. Hidden-tab pause/resume is implemented through the Page Visibility API but was not certified by that probe; its actual observation is retained in [tab-visibility.json](verification/solar/tab-visibility.json).

![Actual public rankings](verification/solar/live-desktop.png)

The following populated layout uses intercepted review fixtures only:

![Review fixtures only](verification/solar/fixture-desktop.png)

[Phone view](verification/solar/live-mobile.png) | [Actual profile](verification/solar/live-profile.png) | [Capture log](verification/solar/capture-check.json)

## Applied methods and limits

Used the installed animation-systems guidance for easing, hierarchy and transform/opacity motion, and the existing design-first, frontend engineering, anti-slop and animation-optimization methods. Concrete viewport, timing and visibility assertions replace the retired finite-sweep assertions because the user now explicitly requested repetition. Earlier reports remain historical records. Tools: isolated Playwright Chrome/Firefox/WebKit, axe, screenshot inspection, TypeScript, Vite, Prettier, Node and Git/GitHub.

The unchanged optional skin-viewer bundle retains Vite's size advisory and remains explicitly activated. Windows WebKit is an engine check, not Safari. CSS viewports and bounded local measurements do not certify physical-device thermals, field frame rates or screen-reader behavior.
