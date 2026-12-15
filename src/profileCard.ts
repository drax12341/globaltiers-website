import { MODES, POINTS, combatTitle, points, type Player } from "./model.ts";

// Match the tier badge inks in golden.css.
const TIER_INK = ["#ffe09a", "#b7d8e6", "#ddba91", "#9bcbae", "#c3c4d2"];
export function profileCardData(player: Player) {
  return {
    name: player.name,
    region: player.region,
    score: points(player),
    title: combatTitle(points(player)),
    modes: MODES.filter((mode) => mode.id !== "overall").map((mode) => ({
      name: mode.name,
      color: mode.color,
      tier: player.tiers[mode.id]?.tier ?? null,
      points: player.tiers[mode.id] ? POINTS[player.tiers[mode.id]!.tier] : 0,
    })),
    url: `https://drax12341.github.io/globaltiers-website/?player=${encodeURIComponent(player.uuid)}`,
  };
}
async function image(url: string): Promise<HTMLImageElement> {
  const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw Error("Image unavailable");
  const source = URL.createObjectURL(await response.blob());
  try {
    const img = new Image();
    img.src = source;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(source);
  }
}
export async function renderProfileCard(player: Player): Promise<Blob> {
  const data = profileCardData(player);
  await document.fonts.ready;
  const [logo, avatar] = await Promise.allSettled([
    image(import.meta.env.BASE_URL + "brand/globaltiers.webp"),
    image(`https://mc-heads.net/skin/${player.uuid}`),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Image export unavailable in this browser");
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    color = "#fff1d2",
    weight = 500,
  ) => {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px Manrope, system-ui, sans-serif`;
    ctx.fillText(value, x, y);
  };
  const backdrop = ctx.createLinearGradient(0, 0, 1200, 720);
  backdrop.addColorStop(0, "#332b18");
  backdrop.addColorStop(0.5, "#18160f");
  backdrop.addColorStop(1, "#100f0b");
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, 1200, 720);
  const gold = ctx.createLinearGradient(48, 0, 1152, 0);
  gold.addColorStop(0, "#d6a53a");
  gold.addColorStop(0.45, "#fff3c5");
  gold.addColorStop(1, "#ba8b2c");
  ctx.fillStyle = gold;
  ctx.fillRect(0, 0, 1200, 3);
  ctx.fillRect(48, 50, 5, 39);
  if (logo.status === "fulfilled") ctx.drawImage(logo.value, 68, 43, 52, 52);
  text(
    "GlobalTiers",
    logo.status === "fulfilled" ? 134 : 72,
    78,
    27,
    "#fff1d2",
    800,
  );
  text("MINECRAFT PVP / PLAYER CARD", 780, 75, 14, "#c1ad8d", 650);
  ctx.fillStyle = "#ffffff18";
  ctx.fillRect(48, 117, 1104, 1);
  let nameX = 48;
  if (avatar.status === "fulfilled") {
    ctx.imageSmoothingEnabled = false;
    // Use the same skin texture as the profile viewer; sized avatar caches can lag.
    const skin = avatar.value,
      face = skin.naturalWidth / 8;
    ctx.drawImage(skin, face, face, face, face, 48, 154, 106, 106);
    if (skin.naturalHeight >= skin.naturalWidth)
      ctx.drawImage(skin, face * 5, face, face, face, 48, 154, 106, 106);
    ctx.imageSmoothingEnabled = true;
    nameX = 180;
  }
  text(data.name, nameX, 198, 43, "#fff1d2", 800);
  text(data.title, nameX, 233, 19, "#ffdd8c", 650);
  text(data.region + " REGION", nameX, 262, 13, "#c1ad8d", 650);
  text(String(data.score), 990, 208, 58, "#fff1d2", 750);
  text("OVERALL POINTS", 988, 239, 12, "#c1ad8d", 650);
  text("CURRENT PLACEMENTS", 48, 318, 13, "#c1ad8d", 700);
  for (let i = 0; i < data.modes.length; i++) {
    const mode = data.modes[i],
      x = 48 + (i % 4) * 282,
      y = 343 + Math.floor(i / 4) * 112;
    ctx.fillStyle = "#2a2519";
    ctx.fillRect(x, y, 258, 93);
    ctx.fillStyle = mode.color;
    ctx.fillRect(x, y, 3, 93);
    text(mode.name, x + 18, y + 28, 17, "#e0e5dc", 650);
    text(
      mode.tier ?? "Not tested",
      x + 18,
      y + 65,
      mode.tier ? 26 : 16,
      mode.tier ? TIER_INK[Number(mode.tier.slice(-1)) - 1] : "#c1ad8d",
      700,
    );
    if (mode.tier)
      text(mode.points + " pts", x + 174, y + 64, 13, "#c1ad8d", 500);
  }
  ctx.fillStyle = "#ffffff18";
  ctx.fillRect(48, 596, 1104, 1);
  text(data.url.replace("https://", ""), 48, 630, 14, "#cbb48e", 500);
  text(
    "Captured " +
      new Date().toISOString().slice(0, 10) +
      " UTC / Current public tiers",
    48,
    663,
    12,
    "#c1ad8d",
  );
  text("Not an official Minecraft service.", 48, 691, 11, "#899283");
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(Error("Could not encode profile card")),
      "image/png",
    ),
  );
}
