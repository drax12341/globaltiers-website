# GlobalTiers

A Minecraft PvP leaderboard built for GitHub Pages, with a live Discord tier feed.

**Website:** https://drax12341.github.io/globaltiers-website/

**Ranking API:** https://globaltiers-discord-bot.draxion0.chatgpt.site/public/rankings

## Features

- Supplied GlobalTiers artwork is used unchanged in the navigation, footer, community strip, framed arena showcase, favicon and link-preview metadata. Rounded frames and restrained gold/crystal accents integrate it with the interface; the animated Earth remains drawn in code.

- Rankings are the landing content, above the fold at desktop and small-phone sizes. The optional arena showcase sits below the board.
- A rotating orthographic Earth with real Natural Earth coastlines, ocean shading and atmospheric rim lighting. Hovering over the visible globe gently enlarges it. All geography is locally hosted public-domain vector data; no generated images or runtime map service.
- The globe draws at a bounded 25 frames per second with capped pixel density, and pauses in hidden tabs, outside the viewport, in calm/off mode and for reduced-motion preferences.
- A sliding gamemode indicator with arrow-key/Home/End navigation; responsive player avatars, watchlist confirmation rings, result-arrival highlights, smooth profile dialogs and tier interactions. Motion responds to user actions rather than continuously animating every surface.
- Search by Minecraft name or `#rank`; Enter opens the first matching profile and Escape clears the query. Rank lookup respects the selected mode and region.
- Five recent player profiles are kept on this device, with a clear-history control. Focus mode expands the board and hides secondary surfaces. Focus mode and row density persist between visits.
- Up to five device-local saved filter views, including gamemode, region, tier, search, watchlist and sorting. Restore or delete them without changing published rankings.
- Overall rankings and eight gamemodes, tier-board/list views, search, region and tier filters, rank/name/recent sorting and shareable URL state.
- Filtered CSV downloads, compact ranking rows, gamemode participation bars and regional testing queue counts.
- An eight-mode points planner that calculates projected points without changing published placements.
- Metallic title shine, button sweeps, moving edge highlights, responsive icon interactions, row transitions, reading progress and a back-to-top control. Calm/off and reduced-motion preferences remain supported.
- Player profiles with a lazily loaded 3D Minecraft skin, current/peak tiers and public change history.
- Two-player comparison, a device-local watchlist, keyboard search (`/`) and command palette (`Ctrl/Cmd K`).
- A linked testing guide, transparent point table, responsive layouts and explicit empty/loading/offline states.

Production uses **real data only**. Fictional player records exist only in browser-test interception and are never bundled into the site. Before the server launches, the leaderboard intentionally shows an empty state.

## Discord updates

The bot backend remains separate because GitHub Pages serves static files. No Discord credential or private staff record is present in this repository or the browser bundle.

Completing an approved Discord test adds its configured `MODE | TIER` role, removes older tier roles for that mode, and publishes the placement. Open pages fetch updates every three seconds. HT3+ requires a separate Helper+ FT4 follow-up. Points follow the table in the site's guide; current tiers count toward overall points, peaks do not.

Manual Discord tier-role changes are reconciled for registered Minecraft profiles. The backend checks up to ten members per five-second batch while the feed is viewed; a full sweep takes approximately `ceil(registered profiles / 10) × 5` seconds plus Discord latency. This is near-real-time polling, not a Gateway push guarantee. Members need to register their Minecraft account first so their Discord role can map to a Minecraft name and UUID. Only the configured mode-specific roles count.

The public API returns Minecraft UUID/name, region, tiers, public change events and aggregate queue counts. It excludes Discord member IDs, tokens, evidence, test-room links and leave requests. Watchlists and atmosphere preferences stay in local browser storage.

## Development

Requires Node 24 or later.

```sh
npm ci
npm run dev
npm test
npm run typecheck
npm run test:browser
npm run build
```

Preview: http://127.0.0.1:5173/globaltiers-website/

Browser tests use installed Google Chrome on Windows. Set `PLAYWRIGHT_CHROME_PATH` to another Chrome executable, or install Playwright Chromium on other systems. Test data is supplied only through Playwright network routes.

## Publishing

`npm run build` emits a verified static build into `docs/`, including `.nojekyll`. The repository's GitHub Pages source is `main` / `docs`. Commit the source and generated `docs/` output, then push `main`; GitHub publishes the new build automatically. The build preserves the previous generated Pages directory under ignored `artifacts/` and produces a clean replacement, so old bundle hashes do not accumulate in publication.

The frontend is React + TypeScript + Vite. Its initial application script is approximately 80 KB gzipped. The optional 3D skin renderer is split into a separate approximately 131 KB gzipped chunk and loads only when a player profile opens. Fonts are self-hosted with their OFL licences in `public/fonts/`.

## Visual sources

The gamemode SVG icons match the user-supplied reference and are self-hosted from MCTiers; their original URLs and mode mapping are recorded in `public/icons/SOURCES.txt`. The background is CSS and canvas, with no AI-generated imagery. Interaction research used [tiery.pl](https://tiery.pl/), [Eclipse](https://tatnatyt.github.io/eclipse-website/), [MCTiers](https://mctiers.net/rankings/overall) and [Hutier](https://hutier.hu/). No reference page code or ranking records were copied.

Minecraft skins are loaded from MC-Heads using the public Minecraft UUID. A failed skin preview falls back without blocking the profile. This is not an official Minecraft service and is not approved by or associated with Mojang or Microsoft.

CSV exports contain all rows in the selected filtered view, with their original rank and selected-mode points. Sorting does not recalculate ranks. Overall tier filtering matches any current placement; mode-specific filtering matches that mode. Queue tester slots are summed across the selected region and can include the same tester in several modes. The planner is local, hypothetical and never writes to the ranking API.
