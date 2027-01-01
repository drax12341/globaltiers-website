# Character and podium refinement — January 1

## Held-item correction

Sword and pearl grips now use their separate Minecraft Java 1.21.11 item-display transforms, adapted to the skin rig's coordinates. The sword handle sits inside the fist; slim skins receive the narrower hand offset. Held poses use the standard bent item arm. Items have one-pixel extruded silhouettes, so their edges remain visible at natural side angles. Pearl release and catch preserve the hand's world orientation. No mace prop was added.

Grip regression checks cover the handle/fist relationship, slim-arm offset, item orientation and exposed pixel edges. All 35 unit tests and 13 Chromium arena tests passed; the affected leaders/profile checks also passed in Firefox and WebKit (four cases). A live-data local inspection recorded no browser errors, failed requests or overflow across five widths. These are browser checks, not a claim of exhaustive parity with Minecraft's renderer.

![Sword grip from front and side, including a slim arm](verification/arena/item-grip.png)

This update supersedes the earlier character playback controls and procedural motion described in ARENA_REPORT.md. Rankings, real player data, tester availability and the GitHub Pages host are unchanged.

## Reference observations

The opening seconds of the supplied 84.53-second recording show recognizable held poses, a pearl preparation/release/catch sequence, a winner's raised-arm pose and short hit feedback. At 24–25 seconds the active ranking portrait changes pose while the dense ranking layout remains stable. These are visible observations. The source rig, keyframes, timing curves and implementation were not available and are not claimed to have been recovered. No reference animation files, scene, audio or source code were copied.

## Implemented

- Six authored six-second clips replace independent sine-wave motion. The shoulder/hip rig remains rigid and Minecraft-like, with outward arm raises, coordinated chest/head movement, small steps, held poses, a short celebration hop and neutral transitions. Quaternion interpolation smooths joint changes. The opening podium deliberately starts with a champion salute, an item routine and footwork.
- Pearl flight has a fixed release point and a release-to-catch arc. Minecraft pearl/sword textures replace the earlier improvised props. No custom mace model is created; mace-mode characters remain unarmed.
- A single shared scene/camera joins the three podium steps on one base. Actual deepslate, gold, iron and copper textures replace the floating gold trays. Lighting, contact shadows, ranks and aligned player labels share one composition. Redundant orbit graphics and the hero's filler footer were removed. Profile/tester bases use the same stone treatment.
- Characters start automatically, including on reduced-motion devices with a softer 30-step/second target. Performance is the master pause/resume state. Old separate Play/Pause preferences no longer suppress animation. Offscreen/hidden/covered renderers still stop, and static or failed-graphics states retain the real rankings. Interface sound remains a separate opt-in setting.
- Tier notes use a matte brown surface, a 214px width and approximately 177px height for an ordinary placed tier in the live capture. Repeated player/mode/value rows and the large footer were removed. The latest tester/test date, peak, points and update date remain available. Cards replace one another immediately and no longer animate their position on entry. Keyboard dismissal, touch inspection and profile control clearance are retained.
- A startup timing defect discovered in final checks was corrected: the frame pacer's initial zero is preserved instead of falling back to a potentially negative first-frame wall-clock delta. Clip indices also wrap safely for negative offsets.

## Assets

The user supplied Minecraft Wiki/Fandom texture references. Those pages denied automated access, so six matching Minecraft Java Edition 1.21.11 PNGs were obtained from the public InventivetalentDev Minecraft asset mirror. Their source URLs and Mojang/Microsoft attribution are recorded in [SOURCES.txt](public/textures/minecraft/SOURCES.txt). These are Minecraft game assets, not original GlobalTiers artwork or purported CC-licensed wiki content. No new fonts, paid generation or animation dependencies were added.

## Verification

Motion tests cover bounded finite poses, neutral loop boundaries, outward shoulder rotation, one pearl flight per clip, opening choreography and a negative startup offset. Browser checks cover automatic playback, Performance persistence, real rendered frame changes, hit feedback, rapid hover transfer, one compact tooltip at a time, no custom mace prop, one/two/three-player layouts, graphics failure, profiles, tester filtering, keyboard/touch use and five responsive widths. Captures use actual public GlobalTiers data; fixtures used in regression tests are not shipped.

The report records headless browser behavior, not physical-device GPU frame times, subjective certification or a long-session thermal/leak guarantee. Third-party skin delivery remains a network dependency. Sound was not audibly reviewed in this refinement.

Results: 32 unit tests passed; all 75 distinct Chromium cases passed across the full run and focused corrections; 26 Firefox/WebKit cases passed. TypeScript, formatting and the production build passed. A final live-data production preview recorded 181 render steps in a three-second desktop sample (60 target) and 91 under reduced motion (30 target), with no long tasks in either window. There were no browser errors, failed requests or horizontal overflow at 320, 390, 768, 1440 and 2560px. The existing dynamically loaded 520kB raw shared skin-viewer chunk still produces a non-fatal Vite size warning.

![Refined shared Minecraft podium](verification/arena/refined-stage.png)

[Compact tier note](verification/arena/refined-tooltip.png) · [Phone layout](verification/arena/refined-mobile.png)
