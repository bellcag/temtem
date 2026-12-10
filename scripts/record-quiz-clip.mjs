/**
 * Record Process V20 quiz clips.
 * Usage: node scripts/record-quiz-clip.mjs [2|3|4|all]
 */
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdirSync, renameSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const FFMPEG = require("ffmpeg-static");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "recordings");
const BASE = process.env.PROTO_URL ?? "http://localhost:5173";
const VIEWPORT = { width: 1440, height: 900 };

const HALFWAY = {
  status: "paused",
  confirmed: false,
  answers: {
    scope: { kind: "selected", slugs: ["additional-renovation-scope"] },
    fire: { kind: "not-sure" },
    structure: { kind: "unanswered" },
    mep: { kind: "unanswered" },
    external: { kind: "unanswered" },
  },
};

const FILLED_WITH_UNSURE = {
  status: "done",
  confirmed: false,
  answers: {
    scope: { kind: "selected", slugs: ["additional-renovation-scope"] },
    fire: { kind: "not-sure" },
    structure: { kind: "selected", slugs: ["above-ceiling-works"] },
    mep: { kind: "selected", slugs: ["mep-changes"] },
    external: { kind: "none" },
  },
};

const pause = (page, ms) => page.waitForTimeout(ms);

async function humanClick(page, locator) {
  await locator.waitFor({ state: "visible", timeout: 15000 });
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error("No bounding box for click target");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
    steps: 16,
  });
  await pause(page, 220);
  await locator.click();
}

function visible(page, role, name) {
  return page.getByRole(role, { name }).locator("visible=true").first();
}

async function installCursor(page) {
  await page.addInitScript(() => {
    const style = document.createElement("style");
    style.textContent = `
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

async function loadProcess(page, { role, quiz }) {
  await page.goto(`${BASE}/process-v20?phase=setup`, {
    waitUntil: "domcontentloaded",
  });
  await page.evaluate(
    ({ nextRole, nextQuiz }) => {
      localStorage.setItem("tempo:role", nextRole);
      localStorage.setItem("tempo:signed-in", "1");
      localStorage.setItem("tempo:v7:job", "job-kopi-t3");
      localStorage.setItem("tempo:v7:phase", "setup");
      const key = "tempo:v16:planned-works:u-301";
      if (nextQuiz) localStorage.setItem(key, JSON.stringify(nextQuiz));
      else localStorage.removeItem(key);
    },
    { nextRole: role, nextQuiz: quiz },
  );
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("heading", { name: "Process", exact: true }).waitFor();
}

function plannedWorksSheet(page) {
  return page.getByRole("dialog", { name: "Planned works", exact: true });
}

async function closeDialog(page, name) {
  const dialog = page.getByRole("dialog", { name });
  if (!(await dialog.isVisible().catch(() => false))) return;
  await dialog.getByRole("button", { name: "Close" }).evaluate((btn) => {
    const key = Object.keys(btn).find((item) => item.startsWith("__reactProps$"));
    const handler = key ? btn[key]?.onClick : null;
    if (typeof handler === "function") {
      handler({ stopPropagation() {}, preventDefault() {} });
      return;
    }
    btn.click();
  });
  await dialog.waitFor({ state: "hidden" }).catch(() => {});
}

async function pickInSheet(page, name) {
  await humanClick(page, plannedWorksSheet(page).getByRole("checkbox", { name }));
  await pause(page, 520);
}

async function nextInSheet(page) {
  await humanClick(
    page,
    plannedWorksSheet(page).getByRole("button", { name: "Next" }),
  );
  await pause(page, 700);
}

async function saveSheet(page) {
  await humanClick(
    page,
    plannedWorksSheet(page).getByRole("button", { name: "Save Answers" }),
  );
  await plannedWorksSheet(page).waitFor({ state: "hidden" });
}

async function openRailStep(page, name) {
  await humanClick(page, visible(page, "button", name));
  await pause(page, 900);
}

async function openFoldedBanner(page, title) {
  await humanClick(page, visible(page, "button", title));
  await page.getByRole("dialog").waitFor();
  await pause(page, 800);
}

/** Footer overlays unmount on capture; call the button handler directly. */
async function pressOverlayAction(page, dialogName, buttonName) {
  const dialog = page.getByRole("dialog", { name: dialogName });
  await dialog.waitFor();
  await dialog.getByRole("button", { name: buttonName }).evaluate((btn) => {
    const key = Object.keys(btn).find((name) => name.startsWith("__reactProps$"));
    const handler = key ? btn[key]?.onClick : null;
    if (typeof handler !== "function") {
      throw new Error(`No React onClick on "${btn.textContent}"`);
    }
    handler({ stopPropagation() {}, preventDefault() {} });
  });
}

async function switchToOfficer(page) {
  await humanClick(page, page.getByRole("button", { name: "Demo: sign in as" }));
  await pause(page, 600);
  await humanClick(page, page.getByRole("option", { name: "Project Officer" }));
  await page.getByRole("heading", { name: "Process", exact: true }).waitFor();
  await pause(page, 900);
}

async function recordContractorRevisit(page) {
  await loadProcess(page, { role: "contractor", quiz: HALFWAY });
  await pause(page, 1600);

  await humanClick(page, visible(page, "button", /Planned Works Quiz/));
  await plannedWorksSheet(page).waitFor();
  await pause(page, 800);

  await pickInSheet(page, "Open / work above ceiling panels");
  await nextInSheet(page);
  await pickInSheet(page, "Electrical, air-con, plumbing, sprinklers, or PA");
  await nextInSheet(page);
  await pickInSheet(page, "None of these");
  await pause(page, 700);
  await saveSheet(page);
  await pause(page, 700);
  await openRailStep(page, "KickOff meeting");
  await pause(page, 2400);
}

async function recordOfficerFillsForContractor(page) {
  await loadProcess(page, { role: "contractor", quiz: null });
  await pause(page, 1400);
  await switchToOfficer(page);
  await openRailStep(page, "KickOff meeting");
  await openFoldedBanner(
    page,
    "Look through Planned works answers before KickOff meeting.",
  );
  await pressOverlayAction(
    page,
    "Look through Planned works answers before KickOff meeting.",
    "Edit answers",
  );
  await plannedWorksSheet(page).waitFor();
  await closeDialog(
    page,
    "Look through Planned works answers before KickOff meeting.",
  );
  await pause(page, 800);

  await pickInSheet(page, "Extra works beyond what was already approved");
  await nextInSheet(page);
  await pickInSheet(page, "Work that could set off alarms or sprinklers");
  await nextInSheet(page);
  await pickInSheet(page, "Open / work above ceiling panels");
  await nextInSheet(page);
  await pickInSheet(page, "Electrical, air-con, plumbing, sprinklers, or PA");
  await nextInSheet(page);
  await pickInSheet(page, "None of these");
  await pause(page, 700);
  await saveSheet(page);
  await pause(page, 800);
  await openRailStep(page, "Site meeting plans");
  await pause(page, 2400);
}

function confirmSheet(page) {
  return page.locator('aside[aria-labelledby="officer-confirm-sheet-title"]');
}

async function closeOtherDialogs(page, keepId) {
  await page.evaluate((id) => {
    for (const dialog of document.querySelectorAll('[role="dialog"]')) {
      if (dialog.getAttribute("aria-labelledby") === id) continue;
      const close = dialog.querySelector('button[aria-label="Close"]');
      if (!close) continue;
      const key = Object.keys(close).find((name) =>
        name.startsWith("__reactProps$"),
      );
      close[key]?.onClick?.({ stopPropagation() {}, preventDefault() {} });
    }
  }, keepId);
}

async function recordOfficerConfirmsToScreener(page) {
  await loadProcess(page, { role: "officer", quiz: FILLED_WITH_UNSURE });
  await pause(page, 1400);
  await openRailStep(page, "Site meeting plans");
  await openFoldedBanner(page, "Agree these answers at KickOff meeting.");
  await pressOverlayAction(
    page,
    "Agree these answers at KickOff meeting.",
    "Confirm answers",
  );
  await confirmSheet(page).waitFor();
  await closeOtherDialogs(page, "officer-confirm-sheet-title");
  const confirm = confirmSheet(page);
  await pause(page, 1400);

  await humanClick(page, confirm.getByRole("button", { name: "Edit answers" }));
  await plannedWorksSheet(page).waitFor();
  await pause(page, 800);
  await pickInSheet(page, "Work that could set off alarms or sprinklers");
  await pause(page, 600);
  await saveSheet(page);
  await confirm.waitFor();
  await pause(page, 1200);

  await humanClick(
    page,
    confirm.getByRole("button", { name: "Confirm answers" }),
  );
  await confirm.waitFor({ state: "hidden" });
  await page.getByRole("status").filter({ hasText: "Answers confirmed." }).waitFor();
  await pause(page, 1200);

  await openRailStep(page, "Site meeting plans");
  await openFoldedBanner(page, "Agreed works");
  await pause(page, 800);
  await humanClick(page, visible(page, "link", "Open Application Screener"));
  await page.getByRole("heading", { name: "Application Screener" }).waitFor();
  await pause(page, 2800);
}

function toMp4(webmPath, mp4Path) {
  const result = spawnSync(
    FFMPEG,
    [
      "-y",
      "-i",
      webmPath,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      mp4Path,
    ],
    { stdio: "inherit" },
  );
  return result.status === 0;
}

async function recordClip(fileStem, run) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    recordVideo: { dir: OUT_DIR, size: VIEWPORT },
  });
  const page = await context.newPage();
  await installCursor(page);
  await run(page);

  const video = page.video();
  await context.close();
  await browser.close();

  const rawPath = video ? await video.path() : null;
  if (!rawPath || !existsSync(rawPath)) {
    throw new Error(`No video written for ${fileStem}`);
  }

  const webmPath = path.join(OUT_DIR, `${fileStem}.webm`);
  const mp4Path = path.join(OUT_DIR, `${fileStem}.mp4`);
  renameSync(rawPath, webmPath);
  const converted = toMp4(webmPath, mp4Path);
  console.log(converted ? `Wrote ${mp4Path}` : `Wrote ${webmPath}`);
}

const CLIPS = {
  2: {
    stem: "02-contractor-revisits-quiz",
    run: recordContractorRevisit,
  },
  3: {
    stem: "03-officer-edits-for-contractor",
    run: recordOfficerFillsForContractor,
  },
  4: {
    stem: "04-officer-confirms-to-screener",
    run: recordOfficerConfirmsToScreener,
  },
};

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const arg = process.argv[2] ?? "all";
  const ids = arg === "all" ? [2, 3, 4] : [Number(arg)];
  for (const id of ids) {
    const clip = CLIPS[id];
    if (!clip) throw new Error(`Unknown clip ${id}`);
    console.log(`Recording clip ${id}: ${clip.stem}`);
    await recordClip(clip.stem, clip.run);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
