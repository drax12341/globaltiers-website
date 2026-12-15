# Cleaner second-pass browser QA

Verified on 15 December 2026 using isolated Windows browsers and the local Vite application. Public-feed and skin images are intercepted fixtures in these tests. Production-preview measurements and unintercepted captures belong to the main implementation workflow.

## Coverage retained and added

Existing tests now open **Filters & tools** before using tier/sort/density/export/saved-view controls, including after reload. All rank, points, filtering, CSV, saved-view, preference and persistence assertions remain. Renderer-specific tests explicitly select **Show interactive skin**; default profile, data, keyboard, PNG and failure tests keep the image-based default. The genuine `mc-heads.net/player/UUID/size` image alias is preserved.

Four added checks verify:

- Collapsing advanced tools preserves tier filtering, compact density, URL state and the published rank/score; search and region remain visible.
- Default profiles request no skin renderer or texture, all eight tiers fit at 320 by 780 and 390 by 844, and explicit activation can fail safely and return to the cached image.
- Body/avatar image failure preserves genuine current tiers, untested modes, points and share/download controls.
- Desktop shortcuts operate the real watchlist, rankings, guide and recent activity.

Existing five-width row geometry, keyboard mode selection, reduced motion, current-versus-peak scoring, empty states, reconnects, lazy-renderer failures, profile tabs, tooltip proximity/Escape and automated accessibility checks remain active. No axe rule was suppressed.

## Actual results and corrections

| Run                                  | Result                                                                                                                                                                                                             |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Complete Chrome suite                | **48/50 passed**, 2.8m. Both failures identified the same invalid `aria-label` on the generic tier-column-heading span.                                                                                            |
| After removing that redundant label  | **3/3 passed**, 23.5s: both failed accessibility checks plus the expanded 320/390 compact-profile check.                                                                                                           |
| Complete Firefox/WebKit scope        | **37/38 passed**, 3.5m: Firefox 19/19, WebKit 18/19. WebKit exposed a guide-dismissal defect.                                                                                                                      |
| WebKit diagnosis before the fix      | **4/4 reproduced the defect**, with immediate and 250ms hover dwell repeated twice. A background/pending tooltip consumed Escape while the guide remained open, even though focus was already on its Close button. |
| Final affected Chrome checks         | **3/3 passed**, 17.3s.                                                                                                                                                                                             |
| Final affected Firefox/WebKit checks | **6/6 passed**, 35.9s, three per engine.                                                                                                                                                                           |

The tooltip implementation now rejects targets outside the active modal and clears background help when a modal opens. The retained regression waits for visible rail help, opens the guide, requires background help to disappear, then requires **one Escape** to close the guide. A separate profile test still requires Escape to dismiss an in-dialog tooltip while leaving its profile open. Both behaviors and the affected WCAG checks passed in all three engines after the fix.

All 50 Chrome workflows and 38 cross-engine cases ultimately passed across complete runs and affected reruns. This is **not** a claim of one clean final 50-case or 38-case run. Exact commands, browsers, phase results and failure history are recorded in [checks.json](checks.json). Formatting and TypeScript checks passed.

## Evidence and limits

New fixture captures are under [qa/](qa/), including compact profiles at both phone widths and Firefox/WebKit ranking layouts at 320, 390, 768, 1440 and 2560 CSS pixels. Chrome 320/390 profile captures and ranking captures were visually inspected; all eight profile rows remain visible. Long usernames can wrap at 320px without clipping. Fixtures deliberately use synthetic skin-shaped images, so they do not prove actual skin appearance. Historical golden verification files are unchanged.

No unresolved application defect remained in this scoped review. Windows Playwright WebKit is not Safari; CSS viewports are not physical-device tests, and automated axe/keyboard checks are not screen-reader certification. No merge or deployment was performed by this verifier.
