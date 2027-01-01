# GlobalTiers design research

## Recording study — 21 December 2026

The complete 67.23-second recording was sampled across its duration, then inspected more closely around tier provenance and the final navigation. Verified observations: sliding background mode artwork (0–10s), green live indicators and Performance feedback (10–20s), compact tier popovers with dates/tester/peak/points (23–35s), searchable/filterable tester availability (36–41s), tournament brackets (42–50s), an official-community modal (51–55s), activity/highlights/resources navigation and footer (56–67s). Audio was not used. Source frameworks, shaders, libraries and exact timings cannot be established from the footage.

GlobalTiers adapts those interactions with its original gold palette and existing assets: stable ranking density, a 39px background-art hover travel, gentle visibility-bounded live rings, accessible top-layer tier cards, real tester queue summaries, community navigation and a direct Performance switch. No sponsor/seasonal artwork or proprietary code was copied. Complete test provenance comes from saved finished tickets; unknown fields remain unknown. Events link to Discord because no website tournament dataset is published; current leaderboard highlights replace unsupported historical awards or Discord XP claims. Full mapping and verification: [video update report](VIDEO_UPDATE_REPORT.md).

## Recording study - 15 December 2026

Inspected the user-supplied `Recording 2026-12-15 211935.mp4` through Video Understanding: 27.1 seconds, 1910x910, 30fps. Eleven sparse overview frames cover 0-25s; six denser frames sample 9-10.25s at 250ms intervals. Audio was available but not requested because this task concerns visual interactions.

Verified observations: mode tabs reveal larger translucent item artwork, brighter mode-colored rims and a horizontal artwork/content shift during pointer movement (9-10.25s; further mode hovers at 12.5, 15, 20 and 22.5s). The leaderboard uses broad metallic gold/silver/bronze rows, rank plates, standing skins and brighter row lighting (5-7.5s). Top navigation highlights the hovered control (17.5s). Diagonal bright streaks cross the background (7.5, 10, 12.5 and 22.5s). The upper-right counter shows a source-specific cumulative tested total.

Adaptation: use GlobalTiers' own mode artwork, warm palette and real public players; move ghost artwork farther and give hovered rows a full-width metallic glow. Use small gold CSS star trails behind the interface, with motion/visibility gates. The header reports the actual current ranked-player count from the authoritative feed. The reference's counter value, holiday artwork, sponsor branding and extra modes are not imported.

The video's exact CSS, easing curves and renderer internals were not inspected. GlobalTiers' 220-300ms hover timing, transform/opacity implementation and three-trail budget are original implementation choices, rather than claimed source-code extraction. Current behavior and verification are in [INTERACTION_REPORT.md](INTERACTION_REPORT.md).

Research date: 13 December 2026. Target: a practical Minecraft PvP ranking application with a distinctive competitive identity.

## Method and evidence boundary

All thirteen supplied URLs were visited in a fresh, isolated headless Google Chrome session through the installed Playwright package. Desktop captures use **1440 × 1000 CSS pixels**, mobile captures **390 × 844**, at device scale factor 1. The first pass captured top, later scroll, and mobile states, plus public computed heading styles, browser animation timings, resource URLs, canvas counts, and page errors. A second pass revisited the seven immersive references after a 20-second settle, with actual mouse-wheel input and additional settled viewport captures. This matters because several references use virtual scrolling or remain on a loader during a quick capture.

Chrome DevTools MCP was unavailable. The requested `design-system-extractor` skill was read, but its exact MCP workflow could not run. Its evidence method was adapted to real Playwright browser evaluation under the user's explicit local-alternative instruction. No static HTML fetch is presented as proof of rendering. The `html-to-interaction-prompts` and `stitched-full-page-capture` skills informed interaction-based sampling and settled viewport captures. These are reference studies, not a reconstruction of another site's design system.

Evidence is classified as:

- **Observed:** visible in browser screenshots, public computed styles, page state, or resource timing entries.
- **Inferred:** a plausible explanation of appearance; not independently verified shader code or rendering architecture.
- **Unknown:** not exposed or not measured. In particular, a canvas does not establish Three.js, WebGL, WebGPU, a particular shader, a draw-call count, or GPU frame cost.

Technical capture metadata, with copied page text omitted, is retained in `research/observations.json` and `research/deep-observations.json`. Selected screenshots are review evidence in `research/captures/`; they are not website assets and are not copied to the deployed `public/` or generated `docs/` output. The larger scratch capture set remains under ignored `artifacts/research/`. The public references are copyrighted by their respective owners; screenshots are retained solely to explain this design study.

No reference assets, fonts, model files, JavaScript bundles, textures, logos, slogans, numerical claims, or animation source code were imported into GlobalTiers. Resource names below are observations of normal browser requests, not downloaded source assets.

## Comparative findings

### 1. Igloo Inc.

[Live source](https://www.igloo.inc/) · [Desktop evidence](research/captures/igloo-desktop.jpg) · [Mobile evidence](research/captures/igloo-mobile.jpg)

**Observed.** The experience is an almost monochrome icy landscape with an architectural object as its main focal point. Surface roughness, terrain relief, contact shadows, and bright material edges create depth without a busy color palette. Small information groups stay at the screen edges. The igloo's blocks separate upward as the sequence advances. On the mobile capture, the subject is recomposed centrally rather than squeezing the desktop typography into the scene. The body computed background was `rgb(160, 165, 177)`; the ordinary DOM heading and canvas queries returned no items even while the screenshot visibly rendered the scene. Several `.ktx2` resources appeared in browser timing entries, including noise and image data textures.

**Inference / unknown.** Compressed GPU textures and noise assets suggest a specialized real-time graphics pipeline. They do not prove a specific Three.js revision, volumetric algorithm, transmission model, raymarcher, WebGPU backend, or frame rate. The absence of ordinary DOM canvases must not be reported as absence of real-time rendering.

**GlobalTiers adaptation.** Use a limited material palette, a grounded object, and deliberately placed key/rim lights for the original arena object. Reserve visual detail for the object and its plinth; keep the leaderboard surface quiet. Use a composed static poster when graphics are unavailable. Do not copy the igloo, ice terrain, block-disassembly choreography, or edge typography.

### 2. Lusion

[Live source](https://lusion.co/) · [Desktop evidence](research/captures/lusion-desktop.jpg) · [Mobile evidence](research/captures/lusion-mobile.jpg)

**Observed.** The current site uses a pale interface, compact navigation, and a large dark media stage containing white, blue, and black sculptural forms. The strong contrast between an economical header and detailed three-dimensional media gives the subject space. Computed headings used `Aeonik`, with sampled desktop sizes of `36px` and `21.6px`. Three canvases were present. Reel video and local font resource requests were visible. The mobile design places the compact header above a tall cropped media stage. The initial top screenshot caught an entrance transition; later settled frames show the finished media composition.

**Inference / unknown.** Visible form shading and canvas presence support a real-time/media-rich presentation, but the exact relationship between video and interactive canvas layers is unverified. Sampled CSS animations included `3000ms linear` loops; that is not the measured duration or easing of the whole introductory sequence.

**GlobalTiers adaptation.** Treat the armory as one bounded, purposeful media stage, and use an authored lighting/material system rather than stacking unrelated backgrounds. Keep all navigation and ranking controls as semantic HTML. Do not reproduce the sculptural forms, asset arrangement, palette, font, or transition sequence.

### 3. Zentry

[Live source](https://zentry.com/) · [Desktop evidence](research/captures/zentry-desktop.jpg) · [Mobile evidence](research/captures/zentry-mobile.jpg)

**Observed.** The live reference has changed from its widely circulated older gaming presentation. It now describes a human-agentic platform and uses vivid blue/violet, oversized condensed type, wireframe-like luminous forms, and alternating large content chapters. Sampled computed styles included body `rgb(85, 66, 255)`, `ZentryScreamer` at `144px` for major product headings, and `Roboto Mono` around `10.8–14.4px` for smaller roles. Three canvases and several video resource requests were recorded. The mobile frame retains a strong full-screen graphic with oversized typography. Early desktop frames showed a brand loader and were not accepted as a finished composition.

**Inference / unknown.** The graphics can be described visually as distorted wireframe/luminous surfaces. Exact shader deformation, GPU compute, postprocessing, and page-transition implementation remain unknown. A sampled `300ms ease-out` CSS transition does not establish the timing of the 3D scene.

**GlobalTiers adaptation.** Take the confidence of one clear competitive headline and a strong object silhouette, while keeping the rankings immediately reachable and the UI much denser. Use GlobalTiers' own typography, gold identity, existing tier colors, and Minecraft object vocabulary. No copied split-word identities, video footage, product names, angular brand shapes, or giant pinned narrative is appropriate.

### 4. KPR

[Live source](https://kprverse.com/) · [Desktop evidence](research/captures/kpr-desktop.jpg) · [Mobile evidence](research/captures/kpr-mobile.jpg)

**Observed.** The desktop combines illustrated character artwork, very large white display typography, small technical labels, and scene-like transitions. Computed samples included `Hexaframe` at `273.6px` with strongly negative tracking and `ABCWhytePlus` around `159.12px` for chapter headings. One canvas and a `.ktx2` noise resource were observed. On the 390px browser viewport, the site explicitly presents an unsupported-resolution/resize message rather than the full desktop experience.

**Inference / unknown.** Perspective/masking effects suggest a coordinated graphics and DOM composition; their exact implementation is unverified. The mobile limitation was observed on this session, not a claim about every mobile device or all versions of the site.

**GlobalTiers adaptation.** Borrow only the hierarchy between bold identity and supporting information. Treat its resolution restriction as a useful anti-pattern: GlobalTiers must preserve complete ranking functionality at 320px and above. Do not copy character art, display letterforms, chapter copy, fictional console data, or interaction gates.

### 5. Active Theory

[Live source](https://activetheory.net/) · [Desktop evidence](research/captures/active-theory-desktop.jpg) · [Mobile evidence](research/captures/active-theory-mobile.jpg)

**Observed.** A nearly black immersive environment stages a small ring-like object with cool reflective highlights. The restrained bright edges and dark negative space make the object legible. Compact navigation stays in the corner; a consent control overlays the lower area. One canvas was present, with no ordinary heading nodes in the initial sample. Browser resource entries included `NBArchitektStd` fonts and reel video. The mobile capture recomposes the object vertically. Sampled DOM animations included `2000ms` transitions with `cubic-bezier(0.39, 0.575, 0.565, 1)` and `cubic-bezier(0.445, 0.05, 0.55, 0.95)`, plus `9000ms linear` loops.

**Inference / unknown.** The ring's specular appearance suggests environment-based reflections. It does not prove a particular physical material, reflection technique, or rendering backend. The observed DOM timing values should not be attributed to the ring shader without source evidence.

**GlobalTiers adaptation.** Use grazing light and dark material separation to make the weapon or crest readable. Keep gold concentrated at material edges and selected states rather than surrounding every panel in neon. Preserve a clear HTML interface and explicit graphics controls instead of making navigation dependent on the scene.

### 6. Bruno Simon

[Live source](https://bruno-simon.com/) · [Desktop evidence](research/captures/bruno-desktop.jpg) · [Mobile evidence](research/captures/bruno-mobile.jpg) · [Interaction evidence](research/captures/bruno-interaction.jpg)

**Observed.** The current reference is a miniature interactive world. The entry view stages a vehicle, tree, and small environmental props on a luminous island over a larger ground pattern. Clicking the visible entry cue and holding ArrowUp for 1.2 seconds entered the world and moved the vehicle; the resulting capture shows changed camera framing, environmental props, and a reset cue. One canvas was present; public controls expose input instructions, audio, quality, reset, and renderer information. Many compressed `.glb` resource URLs are visible in normal resource timing entries. The entry view adapts to a tall mobile viewport. A scene entry prompt establishes that the user is entering an interactive experience.

**Inference / unknown.** A UI renderer label and canvas count are not sufficient to independently certify the backend actually selected on this headless host. No GPU timing or physics implementation was measured. The scene's small-world staging and clear input onboarding are visible findings.

**GlobalTiers adaptation.** Expose pause/reset/quality controls and make graphics a progressive enhancement. Keep important actions accessible through HTML and keyboard equivalents. The tierlist should never require driving, a game tutorial, a scene entry click, or asset loading before search works. Do not copy the vehicle, world, handwritten identity, soundscape, or terrain arrangement.

### 7. Noomo Labs

[Live source](https://labs.noomoagency.com/) · [Desktop evidence](research/captures/noomo-desktop.jpg) · [Mobile evidence](research/captures/noomo-mobile.jpg) · [Interaction evidence](research/captures/noomo-interaction.jpg)

**Observed.** The opening is a pale blue spatial field with tall black typography and an explicit experience start control. A prominent percentage-based loader appears before the public experience. Entering the public desktop experience revealed a large reflective tiled sphere in front of very large black type, a fine dotted backdrop, compact upper-corner navigation, and a hold-interaction cue. Holding the subject for 2.5 seconds transitioned to a pink translucent jellyfish-like model with category markers and visible material/color customization controls. Pointer movement changed the viewpoint/highlight presentation between captures. One canvas, an HDR environment URL, and GLB model URLs were observed. The first mobile resize capture returned to a loader; that screenshot alone cannot establish finished mobile behavior. Sampled CSS timings included `300ms ease-in-out` and `1000ms linear` loops.

**Inference / unknown.** The requested HDR and GLB files indicate a model/environment workflow. They do not independently establish a particular tone mapper, physical material, shader, or postprocessing technique. Exact loading strategy and decoded GPU memory were not measured.

**GlobalTiers adaptation.** Use a recognizable object in a cohesive lighting environment, but avoid experience gates and whole-site loaders. The ranking application must render while optional armory graphics load independently. A failed decorative asset must leave the interface useful.

### 8. Linear

[Live source](https://linear.app/) · [Desktop evidence](research/captures/linear-desktop.jpg) · [Mobile evidence](research/captures/linear-mobile.jpg)

**Observed.** The current homepage uses a near-black product presentation inside a light surrounding shell, low-contrast surface divisions, small navigation, clear sans-serif typography, and detailed application views. Its visual emphasis comes from hierarchy and controlled spacing rather than bright borders. The sampled headline was `44px`, weight `590`, tracking `-0.44px`, color `rgb(247, 248, 248)`, using `Inter Variable`. Supporting section headings sampled at `32px`. No canvases were present in that first sample. On mobile, navigation condenses and the application view remains a bounded visual with adjusted framing.

**Inference / unknown.** No canvas in one sample does not mean there are no graphical effects anywhere. Browser animations included scroll-driven timings marked `auto`; those cannot be translated into seconds without the corresponding scroll timeline.

**GlobalTiers adaptation.** This is the strongest reference for the daily ranking workflow: crisp rows, grouped filters, quiet dividers, readable muted text, and command-palette ergonomics. Use a single shared column definition for table headers and rows. Keep dense eight-mode information legible; do not copy product screenshots or the entire marketing layout.

### 9. Raycast

[Live source](https://raycast.com/) · [Desktop evidence](research/captures/raycast-desktop.jpg) · [Mobile evidence](research/captures/raycast-mobile.jpg)

**Observed.** A black shell (`rgb(7, 8, 10)`) supports a concentrated red diagonal textured hero field, centered white text, a small navigation bar, and product demonstrations with fine lighting on their edges. The sampled hero heading uses `Inter` at `64px`, weight `600`, tracking `-1.28px`. Later heading samples include `20px` and `32px` roles. One canvas was present. Mobile preserves the principal visual and condenses navigation. Sampled browser animations included `1000ms linear` one-shots and `3000ms linear` loops.

**Inference / unknown.** The hero can be described as textured directional light; exact noise generation or shader implementation is unknown. A perceived polished edge is not proof of a particular blur or bloom pipeline.

**GlobalTiers adaptation.** Concentrate accent energy in one scene and use short, precise feedback in the command menu, watchlist, and selected tabs. Keep the existing command shortcut functional. Do not reproduce Raycast's red diagonals, product UI, proprietary mark, or copy.

### 10. Stripe

[Live source](https://stripe.com/) · [Desktop evidence](research/captures/stripe-desktop.jpg) · [Mobile evidence](research/captures/stripe-mobile.jpg)

**Observed.** This session's locale redirected to an English regional version. The hero combines light surfaces, a broad multicolor flowing field at the upper/right edge, an economical left copy column, and small primary/secondary actions. Lower content demonstrates concrete product screens in structured modules. Computed headline samples used `sohne-var` at `48px`, weight `300`, tracking `-0.96px`; supporting headings used `32px`. Four canvases were present. Mobile stacks copy/actions and keeps the graphical field away from important text. A consent notice remains visible. Sampled browser animations included a `600ms linear` loop and `4000–6000ms` linear loops; an `auto` timeline was also recorded.

**Inference / unknown.** The visual field may involve shader or canvas animation, but canvas count alone does not establish that association. Exact data-fetching, bundling, or rendering cost is unknown.

**GlobalTiers adaptation.** Use stable content zones and an obvious control hierarchy. Keep UI screenshots/data truthful and let content determine section structure. Color should communicate mode or tier, not become an all-purpose background. Do not copy the multicolor field or financial product modules.

### 11. Vercel

[Live source](https://vercel.com/) · [Desktop evidence](research/captures/vercel-desktop.jpg) · [Mobile evidence](research/captures/vercel-mobile.jpg)

**Observed.** The current page is predominantly light (`rgb(250, 250, 250)`), with sparse left-aligned text, a large central black triangular subject, broad negative space, and clean product sections. The sampled main heading uses `GeistSans`, `64px`, weight `400`, tracking `-3.84px`; major section headings use `56px`. One canvas was present. Mobile moves the main symbol above centered text and stacks the primary actions. The desktop and mobile compositions are deliberately different rather than merely scaled.

**Inference / unknown.** The subject's shaded appearance and canvas presence do not certify its renderer. The absence of active DOM animations in a momentary sample does not establish absence of motion.

**GlobalTiers adaptation.** Preserve clear alignment and prioritize a recognizable brand object over a wallpaper of effects. Reframe the optional arena subject at narrower widths, and keep the ranking controls independent of its camera. Do not reproduce the triangle, white hero composition, pixel fonts, or surrounding brand/customer content.

### 12. Apple

[Live source](https://www.apple.com/) · [Desktop evidence](research/captures/apple-desktop.jpg) · [Mobile evidence](research/captures/apple-mobile.jpg)

**Observed.** A thin navigation shell leads to repeated product presentations with clear heading/support/action hierarchy and carefully framed product imagery. The mobile design keeps the product visible beneath compact copy and rounded action controls. A region-selection notice was visible in this session. Computed styles expose separate `SF Pro Text` and `SF Pro Display` font families. No canvas was present in the sample; an MP4 hero resource was visible. Sampled DOM one-shots ran `320ms linear`, with starting delays spaced `20ms` apart from `200ms` onward.

**Inference / unknown.** Those sampled values are DOM animation timings, not a claim about all of Apple's camera or product motion. Static product imagery may incorporate sophisticated offline rendering, but no production pipeline was inspected.

**GlobalTiers adaptation.** Give each control a finished default, hover, pressed, focus, disabled, loading, and error state. Use accurate image framing and stable dimensions to avoid shifts. Make the optional scene look complete in its first still. Do not import SF Pro, product assets, marketing grids, or a store-like navigation structure into the tierlist.

### 13. Lando Norris

[Live source](https://landonorris.com/) · [Desktop evidence](research/captures/lando-desktop.jpg) · [Mobile evidence](research/captures/lando-mobile.jpg)

**Observed.** The desktop uses a deliberately athletic identity with pale/olive surfaces, a sharp lime accent, expressive typography, a portrait/helmet focal scene, and large editorial transitions. Lower scroll states include a signature-led composition and strong headline movement. Computed samples include `Mona Sans Variable`, a secondary `Brier` display role around `97.5px`, and very large editorial lettering. Twenty-one canvases were present in the first sample; normal browser requests included helmet/track `.glb` resources and studio `.hdr` environments. The initial desktop-to-mobile resize captured a brand loader. A separate fresh mobile page, allowed to settle for 25 seconds, successfully rendered the full portrait, animated helmet parts, compact store/menu controls, and a tap-to-lock cue.

**Inference / unknown.** Multiple canvases do not establish twenty-one continuously active rendering loops. The GLB/HDR resource names support a model/environment workflow, not a measured draw-call count, exact material configuration, or mobile performance guarantee. The fresh mobile check verifies a rendered responsive composition, not the result of every gesture on physical hardware.

**GlobalTiers adaptation.** Give the competitive identity character through typography, player identity, and material detail. Use an original Minecraft-related object, with much less editorial travel around useful data. Do not reproduce the lime palette, athlete portrait, helmet design, signature, brand letterforms, or chapter choreography.

## Principles translated to GlobalTiers

The useful combination is **object craft from immersive references, operational clarity from product interfaces, and competitive identity from sports**. It is not a collage of thirteen homepages.

| Decision                     | Reference evidence behind it                                                 | GlobalTiers-specific implementation boundary                                                                |
| ---------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| One authored graphical stage | Igloo, Lusion, Active Theory                                                 | Original Minecraft-inspired crest/weapons on a machined plinth; no full-page scene required to use rankings |
| Strong material hierarchy    | Igloo's terrain/contact shadows; Active Theory's grazing highlights          | Obsidian base, warm metal edges, mode-colored subject; quiet data surfaces                                  |
| Information density          | Linear application views; Raycast launcher demonstrations                    | Compact table rows, consistent header columns, grouped search/filter tools, functional keyboard navigation  |
| Sports identity              | Lando's distinct typographic/material language                               | Retain supplied GlobalTiers artwork and existing tier semantics; no borrowed athlete or game-world identity |
| Reframed mobile composition  | Apple, Vercel, Lusion                                                        | Reduce graphical occupancy and rearrange controls; preserve complete 320px ranking access                   |
| Short state continuity       | Sampled 300–320ms UI transitions on several references                       | Use roughly 180–320ms state transitions; longer 500–800ms motion only for optional entrance/scene moments   |
| Useful fallback              | Several references expose loaders/entry gates; KPR rejects a narrow viewport | GlobalTiers content stays ready independently; no splash gate, no resolution rejection                      |
| Truthful statistics          | Product demonstrations communicate actual features                           | Counts, performance bars, tiers, queues, and recent events come only from the public feed                   |

## Original creative direction: Obsidian Circuit

**Visual thesis.** A competitive ranking desk adjoining a crafted Minecraft armory. The armory supplies the memorable material moment. The desk supplies fast scanning, comparison, and trust.

**Identity.** Preserve the existing GlobalTiers artwork, eight gamemodes, Minecraft avatars, and established tier colors. Build a new relationship between graphite/obsidian surfaces, warm ivory type, and championship gold accents. Status mint remains semantic, not wallpaper. Gamemode colors identify selected context. Metallic effects are concentrated on the 3D object and top-ranking details.

**Composition.** A compact brand/navigation shell; one bounded optional arena visual; a clear ranking heading with genuine sync state; horizontal mode navigation; dense ranking table with integrated tools; a quieter supporting rail; genuine mode participation and testing data; a small community invitation and footer. Focus mode gives the board more room. No repeating decorative bento cards, enormous player cards, logo wall, testimonials, fictional activity, or synthetic player history.

**Typography.** Keep self-hosted project fonts and their licenses. Use the existing condensed display face for a short athletic statement, then the existing readable interface face for names, filters, table data, and dialogs. Tabular numerals align ranks/points. Functional labels remain readable; display styling does not spread into long paragraphs.

**Motion narrative.** A short scene-and-type entrance establishes identity. Selected mode movement makes the active context obvious. Table transitions maintain spatial continuity and stay immediately interruptible. Watch/compare/share actions provide confirmation. Dialogs open promptly; profile bars represent current earned points, not fictional activity. Optional scroll movement stays subordinate to the board. Native controls remain usable before decorative motion completes.

**Graphics architecture.** Lazy-load Three.js for the optional arena, reuse the renderer version compatible with the existing skin viewer, and author procedural local geometry/materials. Prefer a small bounded scene over downloading high-poly reference-like assets. Cap device pixel ratio and particle counts, pause offscreen and in hidden tabs, respect live reduced-motion changes, dispose GPU resources, and provide a composed still poster after unsupported or lost rendering. Keep expensive effects out of ranking rows.

**Loading and reliability.** Data loading, unavailable service, stale feed, filtered-empty, and genuinely empty platform are distinct states. A deep-linked player should not be declared missing before its feed resolves. A renderer failure cannot prevent search, sorting, filters, profiles, or comparison.

## Motion mechanisms to reuse, without copying staging

1. **Shared active indicator:** measure the selected control after layout, move one transform-based indicator, and update it after resize. Keyboard/focus selection changes the same application state. Under reduced motion the indicator snaps to its final position.
2. **State-preserving table movement:** record existing row bounds keyed by player UUID before a real dataset/sort change, update layout, and animate only the positional delta. Never change published ranks to create a visual effect. Avoid replaying an entrance on every three-second identical poll.
3. **Bounded object response:** normalize pointer input in the scene container and damp a small orientation offset. Ignore touch hover and avoid intercepting page scroll. Pause and reset are native buttons. The static camera/frame remains a complete composition.
4. **Scene-local atmosphere:** use a fixed, deterministic buffer of sparse particles around the subject. One render-loop owner updates uniforms/transforms. No global pointer chase or particles crossing the leaderboard controls.
5. **Current-performance bars:** map each real current mode tier to its existing 0–60 point value, expose the value in text/native accessible graphics, and animate only the presentation. Do not interpret recent event samples as lifetime history or fabricated rank trajectories.

These are recommended mechanisms rather than assertions that a reference uses a particular library. Their precise installed implementation and measured costs belong in the final engineering report.

## Originality boundary and acceptance gates

The reference-originality rubric was read before choosing the direction. Common techniques—dark surfaces, large type, fading dividers, damped pointer motion, and physically based materials—are reusable grammar. The following signature elements are explicitly excluded: Igloo's icy igloo/disassembly sequence, Lusion's sculptural media, Zentry's identity/type/video world, KPR's characters/console/chapter composition, Active Theory's ring identity, Bruno's vehicle world, Noomo's environment, Raycast's red diagonal signature, Vercel's triangle, Apple's products, and Lando's helmet/signature/lime system.

Before final handoff, check the implemented source **and** rendered output for:

- Reference-brand strings or copied source copy in user-facing content.
- Downloaded reference fonts, textures, models, artwork, video, or code in `public/` and generated deployment output.
- Fictional rankings, invented competitive history, or reference numerical claims.
- A distinctive copied composition or multi-step choreography disguised by recoloring.
- Missing keyboard paths, inaccessible focus, contrast failures, clipped eight-mode rows, narrow-viewport rejection, or blocked ranking access.
- Unbounded scene work, animation surviving teardown, repeated offscreen loops, or an untested fallback.

This document defines inspiration boundaries; it does not certify the final implementation before it has been built and reviewed. Historical source-asset matches and a comprehensive legal/ownership audit of pre-existing project artwork are outside this research scope. Existing third-party gamemode icon provenance must remain documented separately.

## Measurement limits

No reference source bundles were reverse-engineered. Public computed styles and browser timing entries establish visible roles and sampled animation properties, not all technical internals. No Spector.js GPU capture, real mobile device test, accessibility certification, backend audit, audio analysis, production traffic measurement, or rigorous reference-site performance benchmark was performed. Desktop viewport screenshots cannot prove 60 FPS. Loader-only or resolution-restricted views are explicitly identified above. Complete scroll-film recreation and pixel-complete stitched screenshots of all thirteen long sites were not produced; settled viewport states provide the evidence used here.


## January 1: character-led tierlist recordings

Follow-up close inspection of 0–3s and 24–25s distinguishes readable holds, preparation/release/catch and stable ranking layouts from the earlier overly continuous joint motion. GlobalTiers now uses authored neutral-to-action clips, outward shoulder rotation and a fixed-release pearl arc. The source site's animation technology remains unknown. The user separately requested Minecraft textures; the current asset sources and implementation boundaries are recorded in CHARACTER_REFINEMENT.md.

The supplied 84.53-second and 16.37-second clips were inspected through full-duration overview samples and closer motion frames. Visible observations: a top-three character podium and item use (0-17s), dense hover-emote ranking rows (25s), profile tier hierarchy (33s), status/skin/test-count directory cards (50s), community navigation (62s), alternate gamemode board (76s), and profile click tint/particles (14s in the second clip). Framework, animation library, shader implementation and easing constants are inferred rather than verified.

GlobalTiers adapts the interaction principles with original procedural routines, shared rendering, bounded particles, its own warm palette and real platform data. No seasonal reference scene, proprietary assets, motion-capture clips, recordings or code were imported. Audio was available in the tool but not perceptible to the model; the new optional effects are independently authored. See ARENA_DESIGN.md and ARENA_REPORT.md for implementation and verification.
