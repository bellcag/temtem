/**
 * Dashboard v48 key-screen screenshots.
 *
 *   PROTO_URL=http://localhost:5173 node scripts/capture-dashboard-v48.mjs
 *
 * Desktop is 1440×900. Mobile is one phone viewport, 402×874, captured at 3×
 * (1206×2622), the same frame as the chat maps. Do not grow the phone to the
 * scroll height: that strip looks compressed beside the 874-tall frames.
 */
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CUT = process.env.TEMPO_CUT ?? "v48";
const OUT = path.join(ROOT, "screens", `dashboard-${CUT}`);
const BASE = process.env.PROTO_URL ?? "http://localhost:5173";
const HOME = `/home-${CUT}`;
const STORAGE = CUT === "v50" ? "tempo:v50-dash-screen" : "tempo:v48-dash-screen";
/** Keep the viewport at the slot size so the PNG aspect matches the Figma frame. */
const LOCK = process.env.LOCK_VIEWPORT === "1";

const DEVICES = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 402, height: 874 },
};

/** Matches V48_DASH_SCREENS. Menu screens stay at the device that shows the menu. */
const SCREENS = [
  { id: "officer", slug: "project-officer", role: "officer", devices: ["desktop", "mobile"] },
  { id: "tenant", slug: "tenant", role: "tenant", devices: ["desktop", "mobile"] },
  { id: "contractor", slug: "contractor", role: "contractor", devices: ["desktop", "mobile"] },
  { id: "question-typed", slug: "question-typed", role: "officer", devices: ["desktop", "mobile"] },
  { id: "several-projects", slug: "several-projects", role: "officer", devices: ["desktop", "mobile"] },
  { id: "no-project", slug: "no-project", role: "officer", devices: ["desktop", "mobile"] },
  { id: "status-new", slug: "status-new", role: "officer", devices: ["desktop", "mobile"] },
  { id: "status-scoping", slug: "status-scoping", role: "officer", devices: ["desktop", "mobile"] },
  { id: "status-draft", slug: "status-draft", role: "officer", devices: ["desktop", "mobile"] },
  { id: "status-running", slug: "status-running", role: "officer", devices: ["desktop", "mobile"] },
  { id: "status-passed", slug: "status-passed", role: "officer", devices: ["desktop", "mobile"] },
  { id: "status-failed", slug: "status-failed", role: "officer", devices: ["desktop", "mobile"] },
  { id: "status-error", slug: "status-error", role: "officer", devices: ["desktop", "mobile"] },
  { id: "no-documents", slug: "no-documents", role: "officer", devices: ["desktop", "mobile"] },
  { id: "not-shared", slug: "document-not-shared", role: "officer", devices: ["desktop", "mobile"] },
  { id: "mobile", slug: "mobile", role: "officer", devices: ["mobile"] },
  { id: "mobile-menu", slug: "mobile-menu", role: "officer", devices: ["mobile"], menu: true },
  { id: "journey-menu", slug: "tenancy-journey-menu", role: "officer", devices: ["desktop"], menu: true },
];

const ONLY = process.env.ONLY;
const DEVICE = process.env.DEVICE;

async function shot(browser, screen, device) {
  const box = DEVICES[device];
  const context = await browser.newContext({
    viewport: box,
    deviceScaleFactor: device === "mobile" ? 3 : 1,
    isMobile: device === "mobile",
    hasTouch: device === "mobile",
  });
  await context.addInitScript((payload) => {
    sessionStorage.setItem(payload.key, payload.id);
  }, { key: STORAGE, id: screen.id });
  const page = await context.newPage();
  await page.goto(`${BASE}${HOME}?role=${screen.role}`, { waitUntil: "networkidle" });
  await page.getByRole("heading", { level: 1 }).waitFor({ timeout: 20000 });
  await page.waitForTimeout(500);
  if (!LOCK && device !== "mobile" && !screen.menu) {
    const fit = async () =>
      page.evaluate(() => {
        const main = document.querySelector("main");
        const header = document.querySelector("header");
        const headerH = header ? header.getBoundingClientRect().height : 0;
        const clipped = main ? Math.max(0, main.scrollHeight - main.clientHeight) : 0;
        const needed = headerH + (main ? main.scrollHeight : 0) + 32;
        return Math.ceil(Math.max(needed, window.innerHeight + clipped + 8));
      });
    const next = Math.min(Math.max(await fit(), box.height), 4200);
    if (next !== box.height) {
      await page.setViewportSize({ width: box.width, height: next });
      await page.waitForTimeout(200);
      const grown = Math.min(Math.max(await fit(), next), 4200);
      if (grown !== next) await page.setViewportSize({ width: box.width, height: grown });
    }
    await page.waitForTimeout(200);
  }
  const dir = path.join(OUT, screen.id, device, screen.role);
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `01-${screen.slug}.png`);
  await page.screenshot({ path: file });
  const size = page.viewportSize();
  console.log(`${screen.id}/${device} ${size.width}x${size.height}`);
  await context.close();
  return {
    slot: `${screen.id}/${device}/${screen.role}/01`,
    file,
    width: size.width,
    height: size.height,
    id: screen.id,
    device,
    role: screen.role,
  };
}

const browser = await chromium.launch();
const manifest = [];
for (const screen of SCREENS) {
  if (ONLY && !screen.id.startsWith(ONLY)) continue;
  for (const device of screen.devices) {
    if (DEVICE && device !== DEVICE) continue;
    manifest.push(await shot(browser, screen, device));
  }
}
await browser.close();
const manifestPath = path.join(OUT, "manifest.json");
let saved = manifest;
if (DEVICE || ONLY) {
  let previous = [];
  try {
    previous = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch {
    previous = [];
  }
  const bySlot = new Map(previous.map((row) => [row.slot, row]));
  for (const row of manifest) bySlot.set(row.slot, row);
  saved = [...bySlot.values()];
}
writeFileSync(manifestPath, JSON.stringify(saved, null, 1));
console.log(`captured ${manifest.length}`);
