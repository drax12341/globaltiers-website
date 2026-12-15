# Reference-inspired tierlist interactions

Continues the published sunlight theme from `9490188`, using the user's 27-second recording as the motion reference. The recorded study and evidence boundary are in [DESIGN_RESEARCH.md](DESIGN_RESEARCH.md).

## Implemented

- Gamemode tabs now reveal larger translucent artwork that slides horizontally behind the label. The actual icon/content shifts, while a mode-colored rim and wash make the hovered state clearer. Hovering never changes the selected mode. Keyboard focus receives the same clear feedback.
- Player rows receive full-width gold, silver or bronze lighting, a bright lower edge, clearer name emphasis, and small portrait/tier lifts. The large glow lives on an opacity layer; CSS does not fight GSAP's existing row-reordering transform. All player actions and tier meanings remain intact.
- Top navigation has sliding gold underlines, brighter surfaces and restrained icon motion. Search and visual settings receive matching hover feedback.
- The header displays the actual global **Ranked players** count from the authoritative feed. Region, search and mode filters do not rewrite that count. Loading uses an explicit dash, and genuine feed changes update the value. The mobile header keeps the count and search/settings available; the official Discord invitation remains in the testing banner.
- Three small gold shooting-star trails move diagonally behind the upper interface. They cannot intercept clicks and use no canvas or JavaScript frame loop. They pause offscreen, behind dialogs and when the page is hidden. Balanced mode keeps one slower trail; reduced motion and Performance mode disable the trails. Existing bounded tier reflections continue to work.

## Verification

The initial focused Chrome run passed 17/18 checks. Its new star probe called the Web Animations `play()` method while inspecting the timeline, overriding CSS playback control and contaminating the pause assertion. The probe now seeks time without forcing playback; the corrected five-case hover/count/star/layout/accessibility subset passed 5/5. No rule was suppressed and the offscreen assertion still requires zero running trails. Existing ranking, profile, sharing and keyboard assertions remain active.

The 23-unit suite, strict TypeScript, formatter and production build passed. Capture fixtures remain clearly separated from genuine public-service output and are not bundled in the website. Earlier verification folders remain historical records.

Firefox/WebKit initially passed 15/16 selected cases. The remaining WebKit assertion read the old desktop effect budget immediately after resizing; waiting for the asynchronous breakpoint update retained the same ten-surface limit, and the affected case passed. The final header-space star trajectory also passed its movement/visibility/preference check again in all three engines. Overall, 18 distinct Chrome and 16 cross-engine cases passed across the complete runs and affected reruns, not one falsely claimed clean final full run. [Exact scope and history](verification/interaction/checks.json).

The genuine local production sample measured 8/2/8 active tier reflections at top/footer/returned-top, with no offscreen active reflections. Star trails measured 3/0/3 running across the same samples. Four explicitly loaded skin-viewer cycles returned to zero canvases, zero open dialogs and 680 page elements each time. Default profiles still requested no 3D module. Initial JS/CSS are 84,051 / 17,410 bytes gzip; a single laboratory paint sample recorded LCP 2,208ms, CLS 0.0588 and no observed long tasks. These are bounded observations, not field or frame-rate guarantees. [Raw measurements](verification/interaction/performance.json).

![Genuine public rankings](verification/interaction/live-desktop.png)

[Phone view](verification/interaction/live-mobile.png) | [Actual profile](verification/interaction/live-profile.png) | [Capture log](verification/interaction/capture-check.json)

[Gamemode hover](verification/interaction/live-tab-hover.png) | [Player lighting](verification/interaction/live-player-hover.png) | [Navigation hover](verification/interaction/live-navigation-hover.png) | [Natural shooting-star frame](verification/interaction/live-shooting-star.png)

## Methods and limits

Used the installed Video Understanding skill to inspect actual frames before implementation, plus the existing animation-systems, frontend engineering, anti-slop, screenshot and animation-optimization methods. Tools include Video Understanding, isolated Playwright Chrome/Firefox/WebKit, axe, screenshot inspection, TypeScript, Vite, Prettier, Node and Git/GitHub. The supplied recording and its assets are not published or bundled.

No source-site CSS or exact easing is claimed as extracted. The reference's cumulative tested count is unavailable from GlobalTiers' API, so the interface reports current ranked players instead. The unchanged optional skin-viewer bundle retains its Vite size advisory. Windows WebKit is not Safari; headless viewports and bounded measurements do not certify physical-device thermals, field FPS or screen-reader behavior. Actual hidden-tab behavior was not certified by the earlier headless tab-switch probe.
