import { chromium } from "@playwright/test";
import { readdir } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1900 } });
const files = (await readdir("artifacts/research")).filter((x) =>
  x.endsWith("-top.jpg"),
);
await page.goto("http://127.0.0.1:5173/globaltiers-website/");
await page.setContent(
  '<body style="margin:0;background:#222;color:white;font:14px Arial;display:grid;grid-template-columns:repeat(3,1fr);gap:10px">' +
    files
      .map(
        (x) =>
          "<div>" +
          x +
          '<img width="460" height="320" style="object-fit:contain" src="http://127.0.0.1:5173/globaltiers-website/artifacts/research/' +
          x +
          '"></div>',
      )
      .join(""),
);
await page.waitForTimeout(1000);
await page.screenshot({
  path: "artifacts/research/contact.png",
  fullPage: true,
});
await browser.close();
