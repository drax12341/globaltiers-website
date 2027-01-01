# GlobalTiers — Golden Arena

## Direction

A competitive Minecraft lobby wrapped around a fast, legible tierlist. Espresso-black surfaces, parchment text, pale-gold light and metallic first/second/third finishes preserve GlobalTiers' established identity. The opening composition pairs a short search-led introduction with the actual current leaders on interactive podiums. Rankings remain dense rows, not player cards. Native scrolling stays immediate; the existing GSAP row-reordering system retains ownership of row movement.

## Reference evidence

The supplied January 1 recordings show animated Minecraft characters, held and thrown items, hover-driven ranking emotes, moving backgrounds, a tester directory and asymmetric profile tier panels. The main clip is 84.53 seconds; the profile clip is 16.37 seconds. Sparse overview frames and closer animation samples are used to separate visible behavior from inferred implementation. No source-site scene, branding, seasonal art, sounds, code or motion-capture clips are imported. Procedural poses and interaction sounds are authored for this project.

## Implementation contract

- Top three are computed from real rankings for the selected mode. Never fill missing leaders with fictional players. Character interaction is separate from the profile link.
- One lightweight renderer per visible character group; no renderer per ranking row. Hover/focus transfers one animated portrait to the active row, with cached images as the stable initial/failure state.
- Original idle, step, wave, shuffle, celebration and item-use routines blend with frame-independent damping. Click feedback uses a bounded hit flash, recoil and particle pool. Pointer parallax is restrained and never moves text or hit targets.
- Tester cards use registered Minecraft identities, genuine completed-ticket totals, assigned modes and queue/session-derived status. Unavailable testers are labeled away; a promised return time requires real scheduling data.
- Profile placements are sorted by current tier strength. The strongest occupies a larger panel; absent tiers remain visibly untested. Existing provenance popovers, points, history, sharing, comparisons and downloads remain functional.
- Controls use a shared thin gold highlight, small lift and short ease-out. Opt-in sound has a persistent mute toggle, no autoplay music and no audio network dependency.
- Reduced motion and Performance mode retain static imagery and every data/control feature. Hidden tabs, offscreen groups and covered content stop rendering. WebGL failure never removes names, tiers or navigation.

## Acceptance gates

| Gate | Evidence |
| --- | --- |
| Real data and privacy preserved | Feed validation, backend public-data tests, isolated fixture captures labeled separately |
| Hero, hovered row and tester characters animate with correct skins | Rendered browser captures, switching/click/context-failure checks |
| Profile hierarchy and control polish | Desktop/mobile screenshots, keyboard and touch flows |
| Motion stays bounded | Renderer count, visibility/reduced-motion checks, finite frame-time and lifecycle measurements |
| Existing functionality retained | Unit, browser, typecheck and production build checks |
| GitHub remains the publication host | Narrow source/docs commit, existing Pages build and live read-back |
