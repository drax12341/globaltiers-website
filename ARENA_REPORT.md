# GlobalTiers — Golden Arena release

The current character/stage implementation and playback contract are documented in [CHARACTER_REFINEMENT.md](CHARACTER_REFINEMENT.md). The sections below record the preceding releases, including their superseded props and separate Play/Pause controls.

The January 1 redesign adds a game-lobby opening while preserving the compact competitive leaderboard and the existing GitHub Pages host. The public ranking service remains authoritative; no tiers, points, player records, queue memberships or Discord command permissions were rewritten.

## Reference and visual implementation

Both supplied recordings were inspected across their complete durations (84.53s and 16.37s), with denser samples around item movement and profile interactions. Verified visual patterns include podium characters, hovering ranking emotes, pointer depth, colored click impacts, status-based tester cards, larger strongest-placement panels and highlighted controls. Frameworks, easing values, shaders and backend implementations in the source site are not established by the recordings. The audio track was available but this model could not perceive the returned audio; no claim is made to have audited its sounds.

GlobalTiers uses its own espresso, pale-gold and metallic palette, its supplied logo and existing icons. No reference-site branding, seasonal scenery, proprietary assets, sound recordings, code or motion-capture clips are shipped. Six procedural routines animate actual Minecraft skins: shuffle, wave, victory, sidestep, groove and item use. The top-three choreography cycles over time; the profile includes a manual emote switcher. Original practice props represent swords, axes, maces, crystals, pearls and potion-like items. Throws use a detached prop; click feedback uses recoil, a brief red tint and a fixed twelve-particle pool. A small shader supplies soft contact shadows.

The podium has one renderer for up to three real leaders. Rankings share one renderer and animate only the hovered/focused portrait, retaining at most eight previously visited row models. Tester cards share one renderer; twelve cards are paginated. Profiles use one renderer and retain the separate optional rotation viewer. All rendering stops offscreen, behind dialogs and in hidden tabs; clocks clamp resume gaps. Ultra targets at most 60 render steps/second and Balanced targets 30. Reduced motion and Performance mode retain static imagery and data controls. Unsupported graphics remove canvases and disable optional impact/emote actions.

Profiles emphasize the strongest current tier rather than a historical peak. Smaller panels retain every other mode and show untested states honestly. Points, peaks, provenance, history, comparisons, watchlists, profile downloads and share links remain available. Current overall rank, Copy name and a NameMC link add practical profile actions. Controls share a thin highlight, small lift and short ease-out; native scrolling stays immediate. GSAP continues to handle actual row reordering.

Original synthesized tap/open/impact effects are opt-in and device-local. There is no music or audio download. Mute stops active voices; a single AudioContext is reused. Where Web Audio is unavailable, the switch explicitly says Sound unavailable. Audio API behavior was tested, but the model did not audibly review the effects.

## Character playback correction — January 1

A follow-up report showed the static podium and ranking portraits. The supplied screenshot matched the reduced-motion/Performance fallback. An isolated browser reproduced a specific settings conflict: a device requesting reduced motion kept every character renderer disabled even after the visitor explicitly selected Ultra. The renderer, component and CSS each enforced separate motion checks, and the page did not explain the reason.

Character playback now has one shared device-local preference. The podium offers Play animations / Pause animations; Play also recovers a saved Performance setting. Selecting Ultra explicitly enables character playback. Device settings remain the default, with a clear explanation when they suppress motion and a setting to restore them. The preference applies to podium, ranking, tester and profile emotes and the optional skin viewer. A Retry action recreates all character groups after transient graphics failure. Balanced mode also accepts click impacts. Sound remains a separate opt-in control.

The regression checks exercise visible frame changes, impacts, rapid ranking hover transfers, profile emotes and walking, tester scenes, pause/reload persistence, Performance recovery, device-setting restoration and failed-context recovery in Chromium, Firefox and WebKit. The production-build check used real published players and four testers with reduced motion enabled, recovered all character groups, and found no browser errors, failed requests or horizontal overflow at five viewport widths. This reproduction does not establish the exact settings or graphics capability of the reporter's personal browser, which was not accessible.

The full regression run also exposed a tier popup covering profile skin controls during a failed-loader layout shift. Profile details now stay in the tier area below those controls and remain readable in a scrollable card on constrained screens. The geometry checks cover the anchor relationship, viewport bounds and unobstructed profile controls; keyboard dismissal and touch behavior remain covered.

Follow-up verification: 29 unit tests passed; all 74 distinct Chromium checks passed across the full run and focused corrections; 14 targeted Firefox/WebKit checks passed for playback recovery and profile interaction. TypeScript, formatting and the production build passed. Deliberately blocked graphics contexts in failure tests emit expected renderer errors; normal production-build checks have no such errors.

![Character playback explicitly enabled under a reduced-motion device preference](verification/arena/playback-enabled.png)

## Genuine tester directory

The additive hosted-bot release (version 37, migration 0019) publishes registered Minecraft identities, region, scoped assignments, matching open queue modes and distinct completed-ticket totals. Only complete bounded member scans replace the private roster cache. Available/occupied states require real open sessions; away, leave, restrictions or stale membership evidence suppress availability. Stale/offline UI explicitly labels last-known information. No promised return time is invented. Discord IDs, private tickets, evidence and leave/restriction details stay private.

The existing hourly cloud checker and bot activity refresh this roster, with a five-minute minimum refresh interval. Fifteen minutes without a fresh membership snapshot marks the directory stale. This is not Discord online presence or a precise availability schedule. At the live capture there were eleven ranked players and four registered testers, all away because no queues were open. Populated available/occupied states in tests use intercepted fixtures, never shipped as production data.

## Verification

- 29 frontend unit tests passed, including finite/bounded emotes, six-routine cycling, frame-independent damping and extended feed validation.
- All 71 distinct Chromium browser checks passed across the full regression run and focused corrections. Obsolete assumptions that rankings must precede the requested podium and that profiles never animate automatically were replaced with direct ranking access, reachable profile panels and explicit fallback checks.
- 18 new Firefox/WebKit checks passed, including rapid hover transfer, context failure, reduced motion, profile hierarchy, tester filtering, live shrink, stale state and sound opt-in/unsupported fallback. Windows WebKit has no AudioContext in this environment; its unavailable-audio state was verified.
- 365 hosted-bot tests passed, including roster atomicity, pagination bounds, role removals, stale snapshots, genuine counts and privacy. Build and ESM validation passed before publication. Live maintenance reported a complete four-member scoped roster and no errors.
- TypeScript, Prettier, production build and live public-feed compatibility checks passed. Automated WCAG AA checks passed at desktop and narrow browser viewports. Vite retains a non-fatal warning for the 520kB raw shared skin-viewer chunk; it is dynamically loaded, and reduced-motion/Performance startup avoids the character dependency.
- The production-build measurement records approximately 60 render steps/second in finite desktop and phone-viewport samples, no long tasks in those windows, zero offscreen running renderers, no horizontal overflow at 320/390/768/1440/2560px, and stable node/canvas counts over six profile/directory cycles. See [the recorded measurements](verification/arena/verification.json).

These are headless browser observations, not physical-device GPU timing, thermal tests, screen-reader certification or a long-session leak guarantee. Minecraft skin delivery remains an external MC-Heads dependency and can differ between its cached image/texture endpoints. Static images and text remain usable on failure. There is no invented history, return schedule, tournament feed or Discord presence.

Skills actively applied: Build Awwwards Quality Sites, No AI Design Slop, Design First UI Prompting, Frontend UI Engineering, Video To Superprompt, Video Understanding, Animation Systems, Three.js Animation, Three.js Performance, Optimize Web Animations, Iterate Until Verified, Workflow Progress Screenshots and Publish Project To GitHub. Tools used: Context7, Video Understanding, Node/PowerShell, React/Vite/TypeScript, skinview3d/Three.js, Playwright Chromium/Firefox/WebKit, axe, SQLite tests, Git, GitHub and the existing Sites backend workflow. Unrelated tools such as Blender, Roblox and paid media generators were unnecessary.

![Actual live-data arena, captured from the production build](verification/arena/desktop-live.png)

[Ranking hover](verification/arena/rankings-live.png) · [Profile](verification/arena/profile-live.png) · [Tester directory](verification/arena/testers-live.png) · [Phone-sized viewport](verification/arena/mobile-live.png) · [Impact moment](verification/arena/impact-live.png)
