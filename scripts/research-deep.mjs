import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const folder = "artifacts/research/deep";
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const results = [];
const hosts = process.argv.includes("--entry-only")
  ? []
  : [
      "www.igloo.inc",
      "lusion.co",
      "zentry.com",
      "kprverse.com",
      "activetheory.net",
      "bruno-simon.com",
      "labs.noomoagency.com",
    ];
for (const host of hosts) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const record = { host, errors: [], screenshots: [] };
  page.on("pageerror", (error) => record.errors.push(error.message));
  try {
    await page.goto("https://" + host + "/", {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });
    await page.waitForTimeout(20000);
    record.before = await observe(page);
    await snap("settled");
    // Enter only an obvious public experience gate, never a link or form submission.
    const buttons = await page.getByRole("button").all();
    for (const button of buttons) {
      const text = (await button.innerText()).trim();
      if (
        /^(start|enter|explore|immerse|start experience|enter experience)$/i.test(
          text,
        ) &&
        (await button.isVisible())
      ) {
        await button.click({ timeout: 3000 });
        record.entryButton = text;
        await page.waitForTimeout(3000);
        break;
      }
    }
    await page.mouse.move(900, 480);
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(2500);
    await snap("wheel-1");
    await page.mouse.wheel(0, 1600);
    await page.waitForTimeout(2500);
    await snap("wheel-2");
    await page.mouse.wheel(0, 2300);
    await page.waitForTimeout(2500);
    await snap("wheel-3");
    record.after = await observe(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.mouse.wheel(0, -100000);
    await page.waitForTimeout(2500);
    await snap("mobile");
    record.mobile = await observe(page);
    async function snap(name) {
      const path = `${folder}/${host}-${name}.jpg`;
      await page.screenshot({ path, type: "jpeg", quality: 80 });
      record.screenshots.push(path);
    }
  } catch (error) {
    record.failure = error.message;
  }
  results.push(record);
  await writeFile(
    `${folder}/observations.json`,
    JSON.stringify(results, null, 2),
  );
  console.log(
    host,
    record.before?.text?.slice(0, 100),
    record.failure || "done",
  );
  await page.close();
}
if (process.argv.includes("--entry-only")) {
  for (const host of ["bruno-simon.com", "labs.noomoagency.com"]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    });
    await page.goto("https://" + host + "/", {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });
    await page.waitForTimeout(22000);
    if (host === "bruno-simon.com") {
      await page.mouse.click(1090, 325);
      await page.waitForTimeout(5000);
      await page.keyboard.press("ArrowUp", { delay: 1200 });
    } else {
      await page.mouse.click(720, 500);
      await page.waitForTimeout(4000);
      await page.mouse.move(720, 500);
      await page.mouse.down();
      await page.waitForTimeout(2500);
      await page.mouse.up();
    }
    await page.waitForTimeout(3000);
    await page.screenshot({
      path: `${folder}/${host}-interaction.jpg`,
      type: "jpeg",
      quality: 80,
    });
    results.push({
      host,
      interaction:
        host === "bruno-simon.com"
          ? "Click visible entry cue then hold ArrowUp for 1.2s"
          : "Click public start then hold subject for 2.5s",
      after: await observe(page),
    });
    console.log("Interaction checked:", host);
    await page.close();
  }
  await writeFile(
    `${folder}/interaction-observations.json`,
    JSON.stringify(results, null, 2),
  );
}
await browser.close();
async function observe(page) {
  return page.evaluate(() => ({
    title: document.title,
    url: location.href,
    scrollY,
    height: document.documentElement.scrollHeight,
    text: document.body.innerText.slice(0, 3500),
    canvases: [...document.querySelectorAll("canvas")].map((el) => ({
      width: el.width,
      height: el.height,
      rect: {
        width: el.getBoundingClientRect().width,
        height: el.getBoundingClientRect().height,
      },
    })),
    typography: [...document.querySelectorAll("h1,h2,nav,header,a,button")]
      .filter((el) => el.getBoundingClientRect().height > 0)
      .slice(0, 12)
      .map((el) => {
        const s = getComputedStyle(el);
        return {
          tag: el.tagName,
          text: el.textContent?.trim().slice(0, 90),
          font: s.fontFamily,
          size: s.fontSize,
          lineHeight: s.lineHeight,
          spacing: s.letterSpacing,
          color: s.color,
          background: s.backgroundColor,
          radius: s.borderRadius,
          transition: s.transition,
          ease: s.animationTimingFunction,
        };
      }),
    animations: document
      .getAnimations()
      .slice(0, 10)
      .map((a) => ({
        type: a.constructor.name,
        timing: a.effect?.getTiming(),
      })),
    overflow: document.documentElement.scrollWidth > innerWidth,
  }));
}
