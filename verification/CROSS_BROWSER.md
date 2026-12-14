# Cross-browser continuation verification

Verified locally on 14 December 2026. This supplements the existing Chrome checks; it does not replace them or claim a production deployment.

## Environment and reproduction

- Windows, isolated headless Playwright 1.65.2 browser contexts.
- Firefox 159.0, Playwright build 1572.
- Playwright WebKit 27.2, build 2388. This is a Windows WebKit test build, **not Safari**.
- Local Vite server, existing `/globaltiers-website/` base path.
- Public rankings are intercepted with 42 deterministic fixture players. Avatar requests use an intercepted image. Fixtures are confined to the browser tests and do not change platform data.
- Browser binaries and generated captures/results stay in ignored `artifacts/`. No global browser settings, personal profiles or dependencies were changed.

From `website/` in PowerShell:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = "$PWD/artifacts/browsers"
node node_modules/@playwright/test/cli.js install firefox webkit
node node_modules/@playwright/test/cli.js test --config playwright.cross-browser.config.ts cross-browser.spec.ts --reporter line
node node_modules/@playwright/test/cli.js test --config playwright.cross-browser.config.ts continuation.spec.ts --reporter line
```

The managed sandbox prevented Firefox from completing browser IPC and prevented WebKit from creating a page. An isolated launch outside that sandbox succeeded; the actual suite used that approved execution path. These initial launch failures are recorded as an environment limitation, not an application defect. The cross-browser configuration avoids the original Chrome-specific executable override and writes to `artifacts/cross-browser-results/` so it does not overwrite the main suite's results.

## Final result

**14 passed in 1.4 minutes: seven checks in each engine.** The final Playwright `.last-run.json` reports `status: passed` and no failed tests. `node node_modules/typescript/bin/tsc --noEmit` also passed after the changes.

| Gate                                 | Firefox | WebKit | Evidence and scope                                                                                                                                                         |
| ------------------------------------ | ------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rankings and navigation              | Pass    | Pass   | Mode/region/search filtering preserves the published global rank and real point calculation; mode arrow navigation and URL state remain functional.                        |
| Comparison and profile keyboard flow | Pass    | Pass   | Comparison contains the selected players; profile deep link opens; ArrowRight/Home select profile tabs; Escape dismisses dialogs.                                          |
| Narrow eight-mode rows               | Pass    | Pass   | At 320 and 390 CSS pixels all eight tier buttons remain within the row and pass element hit testing; no horizontal page overflow.                                          |
| Performance quality setting          | Pass    | Pass   | Original mode posters load, mode changes select the right poster, optional arena/skin modules are not requested, and profiles explain the disabled 3D preview.             |
| Optional graphics import failure     | Pass    | Pass   | Aborting the lazy arena module leaves 20 ranking rows and the poster usable; mode switching remains functional.                                                            |
| Live 3D and reduced motion           | Pass    | Pass   | Both engines reached `data-state="ready"` and `data-environment="baked"`; HTML pause/resume changes running state; enabling reduced motion stops continuous animation.     |
| Automated accessibility              | Pass    | Pass   | No axe violations for WCAG 2 A/AA and WCAG 2.1 A/AA tags at 1440 and 390 CSS pixels, with reduced motion and Performance mode enabled. No rule exclusions or suppressions. |

Reproducible checks live in [cross-browser.spec.ts](../e2e/cross-browser.spec.ts) with the standalone [configuration](../playwright.cross-browser.config.ts). Generated screenshots are `artifacts/cross-browser-captures/{firefox,webkit}-{320,390}.png`; the Firefox 320 and WebKit 390 captures were visually inspected in addition to geometry assertions. Font wrapping varies between engines, but the inspected ranking controls and eight-mode rows remain usable.

## Confirmed defect and correction

The initial 12-test run passed ten checks and failed the accessibility check in both engines. Axe identified `label-content-name-mismatch`: visible Quick search, Join Discord, Share view, Export and participation labels were replaced by accessible names that omitted the visible phrases or counts. The active Focus control also needed a name matching its visible Exit focus state.

Narrow label fixes now preserve the visible action in each accessible name, use the actual mode participation count, and reflect the focus state. Explicit spaces between adjacent visible JSX labels make Quick search / Ctrl K and mode name / player count read as separate words. Only intentionally affected exact-name selectors in the existing browser suite were updated; behavior assertions were retained. No accessibility rule was disabled.

## Continuation feature review

The four new continuation flows were also run in each engine against the current source: **8 passed in 37.1 seconds**. Both engines verified movement from complete published snapshots, one-minute expiry despite identical polling, keyboard tooltip dismissal/bounds and target proximity, and a real 1200 by 720 PNG download when avatar loading fails. The WebKit-generated fallback card was visually inspected: current tiers, correct points, untested modes, player name and real profile URL remain legible.

The first eight-case run passed seven checks and exposed a transient WebKit tooltip association failure: the tooltip was already visible while its post-render `aria-describedby` effect had not run. The implementation now attaches the description in a layout effect, and focused scrolling repositions the existing tooltip directly. The test uses a retrying attribute assertion while retaining the association requirement. A separate local DOM probe made ten alternating dialog scroll changes in each engine and observed **zero tooltip removals and zero missing associations after animation frames** (2/2 passed). No accessibility requirement was suppressed.

A later visual capture exposed a positional defect that viewport bounds alone did not catch. The dialog's entrance transform changes the containing block of its fixed descendant tooltip; scrolling can then place the tooltip far above its target. A controlled comparison in Chrome, Firefox and WebKit reproduced a legacy fixed child near y=347 while the target was near y=637, with the equivalent entrance transform and roughly 287px dialog scroll. The native popover remained about 9px above that target in all three engines. Without the transform, legacy and native positions matched. This controlled comparison establishes the mechanism; browser scheduling did not provide an exhaustive capture of every frame of the original 250ms entrance.

Tooltips now use a native manual popover in the top layer and measure their actual rendered width. Measuring fixes a separate horizontal error: the previous placement assumed 250px even when the tooltip was about 131px wide, leaving a roughly 69px horizontal gap at the phone viewport. The retained regression test now requires the badge center to lie within the tooltip's width and its vertical gap to stay below 20px, in addition to viewport bounds, description association and Escape behavior.

Read-only review covered `HelpTooltip`, `useRankMovement`/`rankMovement`, `ProfileCardButton`/`profileCard`, and `framePacer`/`ArenaCanvas`: complete mode snapshots precede presentation filters; new/absent players do not invent movement; identical polls do not renew expiry; download data uses current tiers and cleans up object URLs; animation cadence is bounded and resets on resume. This is a scoped review, not a proof of every possible edge case or an assistive-technology certification.

## Limits

These are desktop browser-engine checks with responsive CSS viewports, not physical phones, actual Safari, macOS/iOS, screen-reader certification, production traffic or sustained GPU performance measurements. The cross-browser suite exercises representative rankings/profile flows; the main Chrome suite remains responsible for broader feature coverage. A successful graphics test establishes rendering and lifecycle behavior on this machine, not a universal frame-rate guarantee. Production data, authentication, Discord integrations and deployment were untouched.
