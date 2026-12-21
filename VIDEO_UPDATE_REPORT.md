# GlobalTiers — reference interaction update

The December 21 recording was reviewed across its full 67.23 seconds, with closer inspection of tier cards and community navigation. Its interaction patterns were adapted to GlobalTiers' brown, pale-gold and metallic-gold design. No reference branding, sponsor artwork, seasonal assets or proprietary code was copied. Audio was not used.

## Recording and implementation

| Verified visual observation                        | GlobalTiers implementation                                                                                                                                                                                         |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0–10s: background gamemode artwork slides on hover | Larger background icons travel 39 CSS pixels with transform/opacity easing. Labels and hit areas stay stable. Keyboard focus receives the same treatment.                                                          |
| 10–20s: live indicators and a performance switch   | Genuine connected/open-queue states have gentle green rings. Offscreen, hidden-tab and background-dialog effects pause. Performance restores the previous visual preference; reduced motion retains static status. |
| 23–35s: detailed tier cards                        | Overall, individual-mode and profile cards show mode, region, actual points, saved peak, update date and the latest completed test's date and Minecraft tester identity when recorded.                             |
| 36–41s: tester availability and filters            | Open queue owners are searchable by Minecraft name, mode and region; available and occupied testers are separated. Completed totals count distinct finished tickets, not individual fights or stages.              |
| 42–50s: tournament navigation                      | Events links to official Discord announcements. No website tournament dataset exists to populate a bracket.                                                                                                        |
| 51–55s: official community modal                   | GlobalTiers artwork, real invite, current ranked-player count, modes/regions, private support/appeals and testing guide. No invented online-member count.                                                          |
| 56–67s: activity, highlights and resources         | Genuine published changes and current leaderboard leaders open real profiles. Resources link to official testing information. Tier Tagger retains its existing coming-soon status.                                 |

The recording does not establish its source framework, animation library, database, easing constants or shaders. Those implementations were not claimed as verified facts.

## Data integrity and usability

The hosted public feed adds read-only completed-test provenance and open-queue summaries. Privacy tests confirm that Discord IDs, private ticket IDs, evidence, scores, receipts, credentials and private channel links are excluded. Existing rankings, points, authentication, Discord command permissions and integrations retain their rules; no production player records were rewritten.

Role-only placements show **Not recorded** for absent provenance. Update timestamps are not mislabeled as acquisition dates. A latest test that produced a different tier is identified explicitly. Queue availability is distinct from Discord presence. EU, NA and AS now work throughout feed validation, shareable filters and queue/region controls, fixing the older frontend rejecting valid AS data.

Tier cards use the browser's top layer, fit within the viewport, remain open while hovered and dismiss before their parent dialog. Touch users inspect a tier on the first tap and navigate on the second.

## Verification

Skills applied: Video Understanding, Frontend UI Engineering, No AI Design Slop, Optimize Web Animations, Publish Project to GitHub, and the existing Sites publishing workflow. Tools actually used: Context7 for current React/Playwright guidance, local Playwright Chromium/Firefox/WebKit, axe, TypeScript, Vite, SQLite test databases, Node/PowerShell, the GitHub connector and Sites. No extra rendering engine or paid media generation was added.

The production sample recorded a 4.2ms median browser frame-callback interval; desktop p95 was 8.4ms and phone-viewport p95 was 6.7ms, with no long tasks in either four-second window. Ten community-panel cycles returned to 779 DOM nodes, zero canvases and zero open dialogs. New live rings were paused offscreen. Initial JavaScript was 88,189 gzip bytes and CSS was 20,006 gzip bytes. These finite headless measurements do not certify GPU frame rate, mobile thermals or long-session memory stability.

- 25 frontend unit tests passed. All 62 Chromium cases passed across the full regression run and targeted follow-ups. An older icon assertion now distinguishes nine foreground icons from nine decorative background icons.
- 12 new Firefox/WebKit interaction checks passed, covering touch, top-layer cards, tester filters, Performance mode and automated WCAG AA checks.
- 167 hosted-bot tests passed, including provenance privacy, incomplete-result exclusion, distinct ticket counts and queue availability. Build and ESM validation passed; published as bot version 21.
- Strict TypeScript, formatting and production build passed. Vite retains its existing >500 kB warning for the optional skin viewer, which is loaded after explicit activation.
- [Production measurements](verification/video-update/verification.json) record viewport geometry, animation-frame sampling, offscreen suspension, dialog cycles, bundle sizes and browser errors. Frame callbacks are not GPU timing or physical-phone frame rates.
- The bundled publication audit requires unavailable ripgrep. A scoped file/content audit checks the actual release files instead. Existing result-template pages and the member-count workflow are preserved.

The live capture contains two ranked players, thirteen published changes, no open queues and no completed test provenance for those placements. Populated states use isolated browser/SQLite fixtures, never shipped as website data. The platform has no published tournament dataset, Discord XP feed or released Tier Tagger download. Actual Safari/iOS, physical-device thermals, screen-reader certification and long-session heap behavior remain unverified.

![Published-data desktop interface](verification/video-update/desktop-live.png)

[Tier card](verification/video-update/tier-details-live.png) · [Community](verification/video-update/community-live.png) · [Phone](verification/video-update/mobile-live.png)
