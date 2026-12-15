# Golden tierlist browser verification

Integration update: the main implementation workflow subsequently completed a clean 46/46 Chrome run (113.8 seconds). After checking genuine public image consistency, it changed ranking portraits to the documented `/player/UUID/120` endpoint and share cards to face crops from the actual skin texture; the affected golden and profile/export checks were rerun. See [GOLDEN_REPORT.md](../GOLDEN_REPORT.md) for final production evidence and scope.

Independent review of the golden redesign on 15 December 2026. All browser work used isolated contexts against local Vite with intercepted public-feed fixtures. No production data was changed or deployment performed.

## Scope and retained regressions

The previous tests were adapted to the requested removal of the armory and globe. Their renderer lifecycle, reflection-atlas and scene-poster expectations were replaced with checks that retired graphics are absent, profile 3D stays lazy, profile-module failure remains readable, and failed body images fall back to avatars. Mixed tests retained mode navigation, regional filtering, Performance preferences and real ranking-data assertions. Archived helper unit tests were left intact.

Existing search, global ranks, points, filtering, comparison, watchlists, profile links, keyboard controls, feed recovery, pagination, CSV export, saved views, preferences, session movements and PNG exports remain covered. Tone selectors follow the renamed settings; recently viewed selectors follow the corrected accessible names. No axe rule was disabled.

## Results

| Check                        | Observed result                                                                                                                                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing Chrome workflows    | Initial run: 40/42 passed. Two migrated test assumptions were corrected without weakening behavior: OS reduced motion does not overwrite the selected quality, and an empty feed has no player row. Both passed targeted reruns.                                                      |
| New golden Chrome coverage   | Four cases passed. Final focused run including all four and three affected existing workflows: **7/7 passed, 33.1s**. A fresh integrated 46-case Chrome run is owned by the main implementation workflow.                                                                             |
| Firefox 159.0                | **15/15 passed** in the combined cross-browser run.                                                                                                                                                                                                                                   |
| Playwright WebKit 27.2       | Main run: 14/15 passed. One old test hit a detached-element error during an unnecessary scroll before its assertions. The first row is already above the fold; replacing that scroll with a visible-row assertion preserved all geometry checks. Exact retest: **3/3 passed, 10.7s**. |
| Combined cross-browser scope | **30 distinct cases passed across the main run and exact retest**; the main run itself was 29/30, 2.4m. This is not a claim of one clean 30-case run.                                                                                                                                 |
| Static checks                | TypeScript and formatting checks passed for the changed tests/configuration.                                                                                                                                                                                                          |

The new [golden-tierlist.spec.ts](../e2e/golden-tierlist.spec.ts) verifies 320, 390, 768, 1440 and 2560 CSS-pixel layouts: no horizontal page overflow, a complete initial ranking row, three initial rows at 1440 by 900, aligned eight-mode slots, and hit-testable tier/watch/compare controls. Missing modes explicitly stay untested; a two-mode player's current score remains 14 and published rank remains 4 after filtering. Body URLs use the correct player UUID. Keyboard selection scrolls the active gamemode into view; reduced motion leaves rows still and loads no decorative renderer. Axe found no WCAG 2 A/AA or WCAG 2.1 A/AA violations in tested rankings and profiles at desktop/phone widths. Empty data remains honestly empty.

## Defects found and corrected

- The saved tone was no longer applied to `html[data-scene]` after removing the old scene component. The implementation restored it; preference persistence passed.
- Recently viewed buttons omitted visible region/count/points from their accessible names. The implementation added those values and explicit text spacing. The expanded axe flow now passes.
- A tall first body image overlapped the Player column heading. The implementation aligned that heading with usernames. A retained text-range-versus-image geometry assertion now checks clearance at all five widths; fresh screenshots confirm the correction.

## Visual evidence and limits

Generated captures are ignored local artifacts under `artifacts/golden-review/`. Inspected captures include Chrome at 320/768/1440, Firefox at 320/1440, and WebKit at 390/1440 plus the empty state. The body images in these fixtures are deliberately synthetic: they verify loading, proportions and layout, not actual skin appearance. The main workflow owns unintercepted live captures and production-build measurements.

No unresolved application defect remained in this scoped review. WebKit retains a native gray select appearance where Chrome/Firefox show brown controls; it remains usable and passes the checked accessibility rules. Responsive viewports are not physical-device tests, Windows Playwright WebKit is not Safari, and automated axe/keyboard checks are not screen-reader certification.

Reproduce the dedicated checks from `website/`:

```powershell
node node_modules/@playwright/test/cli.js test e2e/golden-tierlist.spec.ts --workers 1
$env:PLAYWRIGHT_BROWSERS_PATH = "$PWD/artifacts/browsers"
node node_modules/@playwright/test/cli.js test --config playwright.cross-browser.config.ts --workers 1
```

This managed environment required the approved execution path outside its sandbox for browser IPC. Browser binaries stay in ignored workspace artifacts; no global browser configuration was changed.
