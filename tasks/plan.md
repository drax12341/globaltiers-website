# GlobalTiers website

## Accepted scope

GitHub Pages frontend at drax12341/globaltiers-website. Real data only; no fabricated players or placements. The existing hosted Discord backend supplies public Minecraft identities and tiers, with no Discord tokens, staff evidence or leave details exposed. Bot awards publish immediately; manual role changes are reconciled on refresh for registered accounts.

## Visual contract

An original rift arena inspired by tiery.pl's layered atmosphere and Eclipse's orbital motion and command palette. Navy #090c19, surface #11172a, violet #a18aff, cyan #83e7e5, white #eef1ff and podium gold #edc676. Barlow Condensed for the competitive wordmark; Manrope for reading. A panoramic voxel arena, separate aurora and mist, pointer parallax and multi-layer meteor trails make the backdrop memorable. Ranking text stays stable and calm.

Desktop: floating navigation, a compact immersive hero, horizontal gamemode rail, searchable ranking board with recent activity beside it. Mobile: compact navigation, horizontal mode controls, readable player cards and full-width dialogs. Dialogs handle focus and Escape. Reduced motion is respected; full, calm and off effects persist locally.

Capabilities: overall/mode rankings, region/search filters, URL state, player profiles with skin preview, compare, watchlist, recent tier changes, scoring/rules/testing guides, keyboard command menu and share links. Empty, loading, offline, stale and filtered-no-match states are designed explicitly.

## Order

1. Ranking model and tests; static Vite/React setup and original assets.
2. Responsive interface, animation scene and browser interaction tests.
3. Discord tier roles, public ranking API, safe role reconciliation and integration tests.
4. Deploy the backend, build GitHub Pages, verify live pages and document latency/operational limits.

## Verification floor

No secrets in public source/build. No mock data in the production feed. No skipped tests or disabled type checks. Keyboard navigation, small screens and reduced motion must work. Browser fixtures may supply fictional players exclusively inside test interception.
