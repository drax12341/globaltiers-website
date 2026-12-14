# GlobalTiers — Obsidian Circuit

GlobalTiers is a competitive index before it is a visual showcase. Search, compare, read a tier, and open a profile are the primary tasks. Preserve the Minecraft mode icons, supplied brand artwork, established tier colors, real Minecraft skins, and the public ranking authority.

## Composition

1. Compact branded navigation, always with working search, guide, comparison, watchlist, and settings.
2. One page title, feed state, and focus control.
3. Nine keyboard-operable mode tabs, then a dense leaderboard with search and regional controls. A first result must fit in the initial 1440 × 900, 390 × 844, and 320 × 780 viewports.
4. A secondary rail for genuine recent changes, regions, and device-local profile history. No invented activity or promotional statistics. Empty recent-profile scaffolding is omitted until useful.
5. A bounded original armory below the rankings. This is the concentrated graphic moment; it never gates the table.
6. Mode participation, genuine testing queue counts, a hypothetical points planner, community link, and footer.

At narrow widths, controls wrap and mode navigation scrolls horizontally. Player identity occupies the first row; up to eight placements wrap within the second. Region badges reserve their own clear area. Watch/compare remain reachable. Long comparison names wrap without clipping controls.

## Tokens

| Role                     | Value                                             |
| ------------------------ | ------------------------------------------------- |
| Page                     | `#0c0e0e`                                         |
| Data surface             | `#121515`                                         |
| Raised surface           | `#1b1f1e`                                         |
| Primary text             | `#f0f0e9`                                         |
| Secondary text           | `#a1aaa5`                                         |
| Championship/action gold | `#e4c384`                                         |
| Dividers                 | `#ffffff13`                                       |
| Interface type           | Existing self-hosted Manrope, 400–800             |
| Arena display            | Existing self-hosted Barlow Condensed, 800 italic |
| Page title               | 30px desktop; 24–27px phone                       |
| Ranking name             | 12px desktop; 10–12px phone                       |
| Panel radius             | 8px                                               |
| Controls/tier radius     | 3–5px                                             |
| Dialog radius            | 10px                                              |
| Working gutters          | 40px desktop; 28px laptop; 12–18px phone          |
| Interface easing         | `cubic-bezier(.2,.7,.2,1)`                        |

Keep the existing gold/silver/bronze/green/gray tier families and all mode accent mappings in `model.ts`. Color always accompanies explicit tier/region labels. Gold identifies primary actions and first place, rather than surrounding every panel in neon. Shadows explain dialog elevation, not dense table rows.

## Motion ownership

- CSS owns hover, focus, active-state feedback, the measured mode indicator, and short native dialog arrivals.
- GSAP owns finite section choreography and keyed ranking-row positional continuity. Stable UUIDs preserve rows. Identical polls do not replay entrances.
- ScrollTrigger owns only the two lower-section reveal triggers. There is no pinned reading journey or delayed data interaction.
- Lenis is the sole smooth-scroll engine. Native touch scrolling and wheel input within ranking controls/dialogs are preserved. It is not created under reduced motion, calm/off settings, or while an important app dialog is open. The GSAP ticker drives it and cleanup destroys it.
- Three.js owns the armory orientation, crystal motion, particle transform, and floor uniform. Pointer input is local, damped, bounded, and ignored for touch hover. Rendering stops offscreen, in hidden tabs, on explicit pause, and under live reduced-motion changes.
- The existing skin viewer owns its own loop. Idle is genuinely static; Walk/Spin are opt-in. Keyboard turn/reset and drag have the same model state. Calm/reduced motion render stills; Performance mode uses an avatar without importing the viewer.

## Graphic direction and provenance

Use the object-centric 3D lane: faceted crystal, original weapon silhouettes, dark metal, brass edging, a grounded octagonal plinth, and small cool highlights. An offline-baked local `RoomEnvironment`, key/fill/rim lighting, PBR roughness/metalness, Fresnel crystal core, and derivative-based procedural floor create depth. Sparse deterministic dust is confined to the armory. No full-page particles or volumetric fog cross the rankings.

All new meshes and GLSL are authored in `src/graphics/ArenaCanvas.tsx`. Nine poster files are browser captures of those original scenes with interface overlays hidden. No external model, image-generation asset, HDR download, Figma asset, or reference-site texture is needed. The supplied logo remains unchanged; existing icon/font/Natural Earth provenance files remain in `public/`.

Use the installed Three.js r156.1 shared with skinview3d. A renderer migration to WebGPU or a second React Three Fiber ownership layer would add compatibility and bundle risk without serving this bounded scene. No bloom/composer pipeline is added to the armory; geometry, materials, and lighting retain the silhouette at low cost.

## Rejection gates

Reject generic full-screen marketing introductions, a player-card wall, fake trajectories/history, decorative rank changes, repeated glass containers, copied reference identity, a mandatory graphics loader, unsupported render promises, or hidden controls. A graphics failure must leave the entire ranking application operational. Read [DESIGN_RESEARCH.md](DESIGN_RESEARCH.md) for verified source observations and explicit inference limits.

The studio is convolved offline from a 64-pixel cube into a 336 x 256 half-float CubeUV atlas. Its 92,976-byte compressed local asset is fetched only with the armory, decoded asynchronously, and disposed on teardown. Unsupported decompression or asset failure retains direct key/fill/rim lighting. This avoids visitor-side PMREM generation; first shader compilation is still measurable.
