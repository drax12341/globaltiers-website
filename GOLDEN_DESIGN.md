# GlobalTiers — Golden ladder

## Reference and scope

The user supplied `AIR_Screenshot_2026-12-15_16-33-36.png`: a desktop Polish Minecraft tierlist. Observable composition: a compact header, horizontal gamemode controls, a short community banner, broad ranking rows, standing Minecraft skins, prominent first/second/third finishes, and small aligned mode/tier emblems. Seasonal scenery, partner branding, extra gamemodes, testing totals and Polish copy are specific to that source. GlobalTiers uses its own logo, real data, eight modes and Discord service.

## Design contract

- Primary task: scan tiers, find a player, filter a mode/region, open a real profile.
- Palette: espresso `#130f0c`, dark brown `#211914`, raised brown `#2b2119`, warm ivory `#fff4dc`, pale gold `#f6dda0`, gold `#e5b54f`. Existing tier families and mode icons retain their meanings.
- Material: dark bronze-to-black page gradients, pale-gold highlights and brighter metallic gold on selected controls, primary buttons and first place. Warm sunlight belongs behind the leaderboard heading and testing banner. Tier emblems retain their meaningful color families; visible, budgeted reflections loop smoothly with an invisible reset. Ordinary untested rows remain quiet. See [SOLAR_REPORT.md](SOLAR_REPORT.md) for the latest light and motion refinement.
- Structure: compact branded header; short title/feed status; nine mode tabs; a short actual community/testing banner; full-width leaderboard; genuine recent activity/region controls and existing competitive tools below.
- Rankings: 108px podium rows and 88px ordinary desktop rows, full-body images from the existing public skin service, numeric rank, real name/title/points, region and eight stable mode slots. Gold, silver and bronze identify top three. Eight visible mode headings aid column scanning. Missing placements stay explicitly untested with quieter framing. No invented competitors or results in runtime.
- Controls: search and regions remain immediately visible; Filters & tools reveals sorting, tier filters, density, downloads and saved views. Active tier/sort chips remain visible when the panel is closed. A desktop shortcut rail links actual rankings, activity, watchlist and guide actions.
- Mobile: compact header, horizontally scrollable mode tabs, stacked toolbar, eight compact mode slots across the bottom of each row, all player actions reachable. The first result must remain visible at 320 by 780 and 390 by 844.
- Secondary surfaces: profiles, compare, guide, settings, command menu, queues, planner, exports and share cards inherit the same warm palette. Profiles open with a cached skin portrait and compact two-column tier rows; Show interactive skin explicitly activates the existing 3D viewer. The default phone profile exposes the summary and all eight tier rows without a tall renderer displacing the data.
- Motion: immediate input; CSS transforms and opacity for finite dialog/tab/hover feedback; existing keyed GSAP row continuity for genuine reorder. Native scrolling, no continuous decorative page animation. Reduced motion and Performance mode retain complete static states.
- Graphics: use real Minecraft imagery; remove the decorative armory and spinning Earth from the interface. Preserve the existing optional interactive skin viewer within player profiles.

## Acceptance gates

| Gate                                                        | Evidence                                                                      |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Reference-led ranking composition and warm palette          | Actual before/progress/final browser captures                                 |
| Ranking truth and existing features preserved               | Existing model/export/feed/browser checks                                     |
| Eight tier slots, untested states and clear top-three ranks | Populated intercepted fixture capture, labeled as fixtures                    |
| Genuine public identity and skin images                     | Separate unintercepted production preview capture                             |
| Small screens, long names and input controls usable         | Geometry/hit testing at 320/390/768/1440/2560                                 |
| Accessible names, contrast, tabs and dialogs                | Keyboard workflows and unsuppressed axe AA                                    |
| Bounded motion and no decorative graphics requests          | Reduced-motion and optional-module request checks                             |
| Safe publication                                            | Build/typecheck/format/unit/browser checks, isolated branch, GitHub read-back |
