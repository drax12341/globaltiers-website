# Gold gradients and tier sheen

Historical first sheen pass. The later sunlight and seamless repeating motion are recorded in [SOLAR_REPORT.md](SOLAR_REPORT.md).

Continues the published golden tierlist from `7c32719`. The user's latest instruction explicitly authorizes immediate publication after verification.

## Changes

- Dark bronze and near-black surfaces with richer gold illumination, brighter selected modes and pale-gold heading gradients. Stronger primary-button and first-place gradients establish the hierarchy while ordinary rows remain quiet.
- Metallic tier plates retain their existing gold, blue, bronze, green and neutral families. Brief light sweeps run on tested tier emblems, podium rank plates, selected modes, the testing banner and interactive primary controls.
- Sheen runs for 1.15 seconds on entry or interaction, with a small tier-column stagger and a 1.5-second cleanup deadline. There is no repeating animation loop. A shared visibility owner cancels offscreen work, removes background effects when a dialog opens and clears effects in hidden tabs. Reduced motion and Performance mode cancel the sweep. Observers, event handlers and bounded timers are released on cleanup.
- Profiles, comparisons, settings, testing and ranking surfaces inherit the gold/bronze treatment. Downloadable player PNGs now match the darker bronze background and metallic gold accent. Existing data, tier meanings, scoring, skin behavior and controls remain intact.

## Verification

The focused Chrome run initially passed 13/14 checks; the remaining new test used an ambiguous selector for the two existing Visual settings buttons. Scoping that test to the header corrected the harness, and its affected rerun passed. No application change or weakened assertion was needed. The 14 distinct checks cover ranking/profile geometry, current data, image failures, advanced tools, keyboard behavior, sharing, accessibility and the new shine lifecycle. The 23-unit suite, strict TypeScript, formatter and production build passed.

Firefox and WebKit passed **8/8** selected cases: the finite/offscreen/polling sheen test, live reduced-motion/Performance test, five-width ranking geometry and unsuppressed ranking/profile axe AA in each engine. Exact commands and the initial selector correction are retained in [checks.json](verification/radiance/checks.json). No product defect remained in this scope.

The genuine local production sample recorded initial JS **83,388 bytes gzip**, CSS **15,748 bytes gzip**, LCP **1,912ms**, CLS **0.0588**, zero observed long tasks, zero canvases and zero infinite animations. Default profiles requested no 3D module. Four explicitly loaded idle-viewer open/close cycles returned to zero canvases, zero open dialogs and 641 page elements each time. The loaded phone canvas remains clear of its animation controls. These are bounded laboratory observations, not field or frame-rate guarantees; raw values are in [performance.json](verification/radiance/performance.json).

Actual public-data captures are separate from clearly labeled intercepted review fixtures. The fixture records are never bundled in the website. Earlier verification folders remain historical records; browser tests now write new captures to an explicit output directory.

![Actual public rankings](verification/radiance/live-desktop.png)

The following image uses intercepted fictional review players only to show populated tier columns and podium hierarchy:

![Review fixtures only](verification/radiance/fixture-desktop.png)

[Phone rankings](verification/radiance/live-mobile.png) | [Actual profile](verification/radiance/live-profile.png) | [Player PNG](verification/radiance/live-profile-card.png) | [Capture log](verification/radiance/capture-check.json)

## Scope and limits

Applied the existing design-first, frontend engineering, anti-slop audit and animation optimization guidance recorded in [SKILL_APPLICATIONS.md](SKILL_APPLICATIONS.md). Used isolated Playwright Chrome/Firefox/WebKit, axe, screenshot inspection, TypeScript, Vite, Prettier, Node and Git/GitHub. No new rendering framework or visual dependency was installed. The unchanged optional skin/Three.js chunk retains Vite's size advisory and remains explicitly activated.

Browser viewports and local samples do not certify physical-device thermals, field performance, actual Safari or screen-reader behavior. The user-requested glow is bounded and does not change ranking truth or introduce fabricated statistics.
