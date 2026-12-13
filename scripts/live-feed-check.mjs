import { validateFeed } from "../src/model.ts";
const response = await fetch(
  "https://globaltiers-discord-bot.draxion0.chatgpt.site/public/rankings",
  { signal: AbortSignal.timeout(15000) },
);
const body = await response.json();
const valid = validateFeed(body);
console.log(
  JSON.stringify({
    status: response.status,
    valid,
    players: valid ? body.players.length : null,
    events: valid ? body.events.length : null,
    queues: valid ? body.queues.length : null,
  }),
);
if (!response.ok || !valid) process.exitCode = 1;
