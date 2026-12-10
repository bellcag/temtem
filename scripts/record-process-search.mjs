/**
 * Process search clip — side nav → type → pick OneCal → open one result → clear.
 *
 *   node scripts/record-process-search.mjs
 *   node scripts/record-process-search.mjs mobile
 *   node scripts/record-process-search.mjs both
 *
 * Needs Vite on PROTO_URL (default http://localhost:5173).
 * Writes recordings/process-search-start-to-end(.mp4|.webm)
 * and optional *-mobile.*
 */
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdirSync, renameSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.env.PLAYWRIGHT_BROWSERS_PATH?.includes("cursor-sandbox-cache")) {
  delete process.env.PLAYWRIGHT_BROWSERS_PATH;
}

const require = createRequire(import.meta.url);
const FFMPEG = require("ffmpeg-static");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "recordings");
const BASE = process.env.PROTO_URL ?? "http://localhost:5173";

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

const pause = (page, ms) => page.waitForTimeout(ms);

async function humanClick(page, locator) {
  await locator.waitFor({ state: "visible", timeout: 15000 });
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error("No bounding box for click target");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
    steps: 10,
  });
  await pause(page, 140);
  await locator.click();
}

async function humanType(page, locator, text) {
  await locator.waitFor({ state: "visible" });
  await locator.click();
  await pause(page, 180);
  await locator.pressSequentially(text, { delay: 200 });
}

function installChrome(page) {
  return page.addInitScript(() => {
    const style = document.createElement("style");
    style.textContent = `
      [aria-label="Demo: sign in as"] { display: none !important; }
      #demo-cursor {
        position: fixed;
        z-index: 2147483647;
        width: 22px;
        height: 22px;
        margin: -3px 0 0 -3px;
        border-radius: 50%;
        border: 2px solid #7a35b0;
        background: rgba(122, 53, 176, 0.22);
        pointer-events: none;
        left: 0;
        top: 0;
        transition: transform 80ms ease-out, background 80ms ease-out;
      }
      #demo-cursor.is-down {
        transform: scale(0.82);
        background: rgba(122, 53, 176, 0.4);
      }
    `;
    const cursor = document.createElement("div");
    cursor.id = "demo-cursor";
    const move = (e) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
    };
    const down = () => cursor.classList.add("is-down");
    const up = () => cursor.classList.remove("is-down");
    const attach = () => {
      if (!document.getElementById("demo-cursor")) {
        document.documentElement.appendChild(style);
        document.documentElement.appendChild(cursor);
      }
    };
    document.addEventListener("mousemove", move, true);
    document.addEventListener("mousedown", down, true);
    document.addEventListener("mouseup", up, true);
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", attach);
    } else {
      attach();
    }
  });
}

async function tenantStorage(browser, viewport, mobile) {
  const context = await browser.newContext({
    viewport,
    isMobile: mobile,
    hasTouch: mobile,
  });
  const page = await context.newPage();
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    localStorage.setItem("tempo:role", "tenant");
    localStorage.setItem("tempo:signed-in", "1");
    localStorage.setItem("tempo:v7:job", "job-kopi-t3");
    localStorage.setItem("tempo:v7:outlet", "u-301");
  });
  const state = await context.storageState();
  await context.close();
  return state;
}

async function openProcessFromNav(page, mobile) {
  if (mobile) {
    await humanClick(page, page.getByRole("button", { name: "Open menu" }));
    await pause(page, 280);
  }
  await humanClick(
    page,
    page.getByRole("link", { name: "Process", exact: true }).locator("visible=true").first(),
  );
  await page.getByRole("heading", { name: "Process", exact: true }).waitFor();
}

async function walkthrough(page, mobile) {
  const started = Date.now();
  await page.goto(`${BASE}/home`, { waitUntil: "networkidle" });
  await page
    .getByRole("heading", { name: /Good (morning|afternoon|evening), Sarah/ })
    .waitFor();
  await pause(page, 1400);

  await openProcessFromNav(page, mobile);
  const search = page.getByRole("combobox", { name: "Search guides" });
  await search.waitFor();
  await pause(page, 2600);

  await humanClick(page, search);
  const overlay = page.getByRole("listbox", { name: "Suggested guides" });
  await overlay.getByText("Try these").waitFor();
  await pause(page, 1100);

  await humanType(page, search, "OneCal");
  await overlay.getByText("Suggested").waitFor();
  const oneCal = overlay.getByRole("option", { name: "OneCal", exact: true });
  await oneCal.waitFor();
  await pause(page, 1600);
  await humanClick(page, oneCal);
  await overlay.waitFor({ state: "hidden" });

  await page.getByRole("heading", { name: /results? for/ }).waitFor();
  const result = page.getByRole("button", { name: /OneCalendar for the unit/ }).first();
  await result.waitFor();
  await pause(page, 5500);
  await humanClick(page, result);
  await page.getByRole("heading", { name: "OneCalendar for the unit" }).waitFor();
  await pause(page, 5000);

  await humanClick(page, page.getByRole("button", { name: "Clear search" }));
  await page
    .getByText("Clear search to return to the map.")
    .waitFor({ state: "hidden" });
  await page.getByRole("region", { name: "Access for the team" }).waitFor();
  await pause(page, 2200);
  console.log(`Story ${(Date.now() - started) / 1000}s`);
}

function toMp4(webmPath, mp4Path, size) {
  const result = spawnSync(
    FFMPEG,
    [
      "-y",
      "-i",
      webmPath,
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "18",
      "-pix_fmt",
      "yuv420p",
      "-r",
      "30",
      "-vf",
      `scale=${size.width}:${size.height}:flags=lanczos`,
      "-movflags",
      "+faststart",
      mp4Path,
    ],
    { stdio: "inherit" },
  );
  return result.status === 0;
}

async function recordClip(stem, mobile) {
  const viewport = mobile ? MOBILE : DESKTOP;
  const browser = await chromium.launch({ headless: true });
  const storage = await tenantStorage(browser, viewport, mobile);
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: mobile ? 3 : 2,
    isMobile: mobile,
    hasTouch: mobile,
    storageState: storage,
    recordVideo: { dir: OUT_DIR, size: viewport },
  });
  const page = await context.newPage();
  await installChrome(page);
  await walkthrough(page, mobile);

  const video = page.video();
  await context.close();
  await browser.close();

  const rawPath = video ? await video.path() : null;
  if (!rawPath || !existsSync(rawPath)) {
    throw new Error(`No video written for ${stem}`);
  }
  const webmPath = path.join(OUT_DIR, `${stem}.webm`);
  const mp4Path = path.join(OUT_DIR, `${stem}.mp4`);
  renameSync(rawPath, webmPath);
  const converted = toMp4(webmPath, mp4Path, viewport);
  console.log(converted ? `Wrote ${mp4Path}` : `Wrote ${webmPath}`);
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const arg = process.argv[2] ?? "desktop";
  const jobs =
    arg === "both"
      ? [
          ["process-search-start-to-end", false],
          ["process-search-start-to-end-mobile", true],
        ]
      : arg === "mobile"
        ? [["process-search-start-to-end-mobile", true]]
        : [["process-search-start-to-end", false]];
  for (const [stem, mobile] of jobs) {
    console.log(`Recording ${stem} (${mobile ? "390×844" : "1440×900"})`);
    await recordClip(stem, mobile);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
