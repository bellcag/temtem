/**
 * HD Process V20 prototype clips. One file per scenario.
 *
 *   npm run record:videos
 *   npm run record:videos -- look-contractor
 *   npm run record:videos -- quiz-officer-locks
 *
 * First time: npm i -D playwright ffmpeg-static && npx playwright install chromium
 * Needs Vite on PROTO_URL (default http://localhost:5173).
 * Clips write to recordings/*.mp4 — do not film these in the Cursor agent.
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

const DESKTOP = { width: 1920, height: 1080 };
const MOBILE = { width: 390, height: 844 };
const MOBILE_VIDEO = { width: 1080, height: 1920 };

const HALFWAY = {
  status: "paused",
  confirmed: false,
  answers: {
    scope: { kind: "selected", slugs: ["large-scale-renovation"] },
    fire: { kind: "none" },
    structure: { kind: "unanswered" },
    mep: { kind: "unanswered" },
    external: { kind: "unanswered" },
  },
};

const FILLED = {
  status: "done",
  confirmed: false,
  answers: {
    scope: { kind: "selected", slugs: ["large-scale-renovation"] },
    fire: { kind: "none" },
    structure: { kind: "selected", slugs: ["above-ceiling-works"] },
    mep: { kind: "selected", slugs: ["mep-changes"] },
    external: { kind: "none" },
  },
};

const pause = (page, ms) => page.waitForTimeout(ms);

function visible(page, role, name) {
  return page.getByRole(role, { name }).locator("visible=true").first();
}

async function humanClick(page, locator) {
  await locator.waitFor({ state: "visible", timeout: 15000 });
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error("No bounding box for click target");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
    steps: 14,
  });
  await pause(page, 180);
  await locator.click();
}

function installCursor(page) {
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

async function boot(page, { role, quiz = null, path: startPath = "/home" }) {
  await page.goto(`${BASE}${startPath}`, { waitUntil: "domcontentloaded" });
  await page.evaluate(
    ({ nextRole, nextQuiz }) => {
      localStorage.setItem("tempo:role", nextRole);
      localStorage.setItem("tempo:signed-in", "1");
      localStorage.setItem("tempo:v7:job", "job-kopi-t3");
      localStorage.setItem("tempo:v7:outlet", "u-301");
      localStorage.setItem("tempo:v17:lastPhase", "setup");
      const key = "tempo:v16:planned-works:u-301";
      if (nextQuiz) localStorage.setItem(key, JSON.stringify(nextQuiz));
      else localStorage.removeItem(key);
    },
    { nextRole: role, nextQuiz: quiz },
  );
  await page.reload({ waitUntil: "networkidle" });
}

async function openProcess(page, mobile) {
  if (mobile) {
    await humanClick(page, page.getByRole("button", { name: "Open menu" }));
    await pause(page, 400);
  }
  await humanClick(
    page,
    page.getByRole("link", { name: "Process", exact: true }).locator("visible=true").first(),
  );
  await page.getByRole("heading", { name: "Process", exact: true }).waitFor();
  await pause(page, 900);
}

async function pickPhase(page, name) {
  await humanClick(page, page.getByRole("tab", { name, exact: true }));
  await pause(page, 1100);
}

async function scrollCards(page, count = 6) {
  const cards = page.locator('article[id^="step-"]');
  const n = await cards.count();
  const limit = Math.min(n, count);
  for (let i = 0; i < limit; i += 1) {
    await cards.nth(i).scrollIntoViewIfNeeded();
    await pause(page, 850);
  }
}

async function lookTour(page, { mobile, role, rail = [] }) {
  await boot(page, { role, quiz: null, path: "/home" });
  await pause(page, 1200);
  await openProcess(page, mobile);
  await pickPhase(page, "Build");
  await scrollCards(page, 3);
  await pickPhase(page, "Operate");
  await pause(page, 800);
  await pickPhase(page, "Exit");
  await pause(page, 800);
  await pickPhase(page, "SetUp");
  await pause(page, 700);
  await scrollCards(page, mobile ? 7 : 5);
  for (const name of rail) {
    const step = visible(page, "button", name);
    if (await step.isVisible().catch(() => false)) {
      await humanClick(page, step);
      await pause(page, 1000);
    }
  }
  await pause(page, 1400);
}

function quizSheet(page) {
  return page.getByRole("dialog", { name: "Planned Works Quiz" });
}

async function pickInSheet(page, name) {
  await humanClick(page, quizSheet(page).getByRole("checkbox", { name }));
  await pause(page, 480);
}

async function nextInSheet(page) {
  await humanClick(page, quizSheet(page).getByRole("button", { name: "Next" }));
  await pause(page, 650);
}

async function saveSheet(page) {
  await humanClick(
    page,
    quizSheet(page).getByRole("button", { name: "Save Answers" }),
  );
  await quizSheet(page).waitFor({ state: "hidden" });
}

async function openQuizFromStepCard(page) {
  const card = page.locator(
    "#step-pre-kickoff-confirmation-of-meeting-attendees",
  );
  await card.scrollIntoViewIfNeeded();
  await pause(page, 600);
  const onCard = card.getByRole("button", { name: /Planned Works Quiz/ }).first();
  if (await onCard.isVisible().catch(() => false)) {
    await humanClick(page, onCard);
  } else {
    await humanClick(page, visible(page, "button", /Planned Works Quiz/));
  }
  await quizSheet(page).waitFor();
  await pause(page, 700);
}

async function openQuizFlexible(page) {
  await humanClick(page, visible(page, "button", /Planned Works Quiz/));
  await page.getByRole("dialog").waitFor();
  await pause(page, 600);
  if (await quizSheet(page).isVisible().catch(() => false)) return;
  const resume = page
    .getByRole("button", { name: /Continue answers|Edit answers|See planned works/ })
    .locator("visible=true")
    .first();
  if (await resume.isVisible().catch(() => false)) {
    await pressVisibleAction(page, /Continue answers|Edit answers|See planned works/);
    const gate = page.getByRole("dialog", {
      name: "Edits change the Application Screener",
    });
    if (await gate.isVisible().catch(() => false)) {
      await pressDialogAction(
        page,
        "Edits change the Application Screener",
        "Edit answers",
      );
    }
  }
  await quizSheet(page).waitFor();
  await pause(page, 500);
}

async function pressDialogAction(page, dialogName, buttonName) {
  const dialog = page.getByRole("dialog", { name: dialogName });
  await dialog.waitFor();
  const btn = dialog.getByRole("button", { name: buttonName }).first();
  await btn.evaluate((el) => {
    const key = Object.keys(el).find((name) => name.startsWith("__reactProps$"));
    const handler = key ? el[key]?.onClick : null;
    if (typeof handler !== "function") {
      throw new Error(`No React onClick on "${el.textContent}"`);
    }
    handler({ stopPropagation() {}, preventDefault() {} });
  });
}

async function pressVisibleAction(page, buttonName) {
  const btn = page.getByRole("button", { name: buttonName }).locator("visible=true").first();
  await btn.waitFor({ state: "visible" });
  await btn.evaluate((el) => {
    const key = Object.keys(el).find((name) => name.startsWith("__reactProps$"));
    const handler = key ? el[key]?.onClick : null;
    if (typeof handler === "function") {
      handler({ stopPropagation() {}, preventDefault() {} });
      return;
    }
    el.click();
  });
}

async function openFoldedBanner(page, title) {
  await humanClick(page, visible(page, "button", title));
  await page.getByRole("dialog").waitFor();
  await pause(page, 800);
}

async function recordLookContractor(page) {
  await lookTour(page, {
    mobile: true,
    role: "contractor",
    rail: ["OneCalendar for the unit", "KickOff meeting"],
  });
}

async function recordLookTenant(page) {
  await lookTour(page, {
    mobile: false,
    role: "tenant",
    rail: ["OneCalendar for the unit", "KickOff meeting"],
  });
}

async function recordLookOfficer(page) {
  await lookTour(page, {
    mobile: false,
    role: "officer",
    rail: [
      "OneCalendar for the unit",
      "KickOff meeting",
      "Renovation permits in OneCalendar",
    ],
  });
}

async function recordQuizContractorStarts(page) {
  await boot(page, {
    role: "contractor",
    quiz: null,
    path: "/process-v20?phase=setup",
  });
  await page.getByRole("heading", { name: "Process", exact: true }).waitFor();
  await pause(page, 1000);
  await openQuizFromStepCard(page);
  await pickInSheet(page, "A full strip-out and rebuild");
  await nextInSheet(page);
  await pickInSheet(page, "None of these");
  await pause(page, 500);
  await saveSheet(page);
  await pause(page, 1600);
}

async function recordQuizContractorReturns(page) {
  await boot(page, {
    role: "contractor",
    quiz: HALFWAY,
    path: "/process-v20?phase=setup",
  });
  await page.getByRole("heading", { name: "Process", exact: true }).waitFor();
  await pause(page, 1100);
  await openQuizFlexible(page);
  await pickInSheet(page, "Open / work above ceiling panels");
  await nextInSheet(page);
  await pickInSheet(page, "Electrical, air-con, plumbing, sprinklers, or PA");
  await nextInSheet(page);
  await pickInSheet(page, "None of these");
  await pause(page, 500);
  await saveSheet(page);
  await pause(page, 1800);
}

async function recordQuizTenantSees(page) {
  await boot(page, {
    role: "tenant",
    quiz: FILLED,
    path: "/home",
  });
  await pause(page, 900);
  await openProcess(page, false);
  const banner = page
    .getByRole("button", { name: /Works for KickOff briefing|Works noted/ })
    .locator("visible=true")
    .first();
  await banner.scrollIntoViewIfNeeded();
  await pause(page, 600);
  await humanClick(page, banner);
  await page.getByRole("dialog").waitFor();
  await pause(page, 2200);
  await humanClick(
    page,
    page.getByRole("dialog").getByRole("button", { name: "Close", exact: true }),
  );
  await pause(page, 1200);
}

async function recordQuizOfficerCompletes(page) {
  await boot(page, {
    role: "officer",
    quiz: HALFWAY,
    path: "/process-v20?phase=setup",
  });
  await page.getByRole("heading", { name: "Process", exact: true }).waitFor();
  await pause(page, 1000);
  await page
    .locator("#step-pre-kickoff-confirmation-of-meeting-attendees")
    .scrollIntoViewIfNeeded();
  await pause(page, 700);
  await openQuizFlexible(page);
  await pickInSheet(page, "Open / work above ceiling panels");
  await nextInSheet(page);
  await pickInSheet(page, "Electrical, air-con, plumbing, sprinklers, or PA");
  await nextInSheet(page);
  await pickInSheet(page, "None of these");
  await pause(page, 500);
  await saveSheet(page);
  await pause(page, 1800);
}

async function recordQuizOfficerLocks(page) {
  await boot(page, {
    role: "officer",
    quiz: FILLED,
    path: "/process-v20?phase=setup",
  });
  await page.getByRole("heading", { name: "Process", exact: true }).waitFor();
  await pause(page, 1000);
  const kickoff = page.locator("#step-kickoff-requirements-plan-alignment");
  await kickoff.scrollIntoViewIfNeeded();
  await pause(page, 800);
  const confirmOnCard = kickoff
    .getByRole("button", { name: "Confirm answers" })
    .locator("visible=true")
    .first();
  if (await confirmOnCard.isVisible().catch(() => false)) {
    await humanClick(page, confirmOnCard);
  } else {
    await openFoldedBanner(page, "Agree these answers at KickOff meeting.");
    await pressDialogAction(
      page,
      "Agree these answers at KickOff meeting.",
      "Confirm answers",
    );
  }
  const confirm = page.locator(
    'aside[aria-labelledby="officer-confirm-sheet-title"]',
  );
  await confirm.waitFor();
  await pause(page, 1200);
  await humanClick(page, confirm.getByRole("button", { name: "Confirm answers" }));
  await confirm.waitFor({ state: "hidden" });
  await page
    .getByRole("status")
    .filter({ hasText: "Answers confirmed." })
    .waitFor();
  await pause(page, 1200);
  await kickoff.scrollIntoViewIfNeeded();
  await pause(page, 600);
  const agreedDialog = page.getByRole("dialog", { name: /Agreed works/ });
  if (!(await agreedDialog.isVisible().catch(() => false))) {
    const agreed = page
      .getByRole("button", { name: /Agreed works|Read agreed works/ })
      .locator("visible=true")
      .first();
    if (await agreed.isVisible().catch(() => false)) {
      await pressVisibleAction(page, /Agreed works|Read agreed works/);
    }
  }
  await page.getByRole("dialog").waitFor();
  await pause(page, 800);
  await humanClick(
    page,
    page.getByRole("dialog").getByRole("link", { name: "Open Application Screener" }),
  );
  await page.getByRole("heading", { name: "Application Screener" }).waitFor();
  await pause(page, 2400);
}

function toMp4(webmPath, mp4Path, size) {
  const args = [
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
  ];
  const result = spawnSync(FFMPEG, args, { stdio: "inherit" });
  return result.status === 0;
}

async function recordClip(stem, run, kind) {
  const mobile = kind === "mobile";
  const viewport = mobile ? MOBILE : DESKTOP;
  const videoSize = mobile ? MOBILE_VIDEO : DESKTOP;
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: mobile ? 3 : 2,
    isMobile: mobile,
    hasTouch: mobile,
    recordVideo: { dir: OUT_DIR, size: videoSize },
  });
  const page = await context.newPage();
  await installCursor(page);
  await run(page);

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
  const converted = toMp4(webmPath, mp4Path, videoSize);
  console.log(converted ? `Wrote ${mp4Path}` : `Wrote ${webmPath}`);
}

const CLIPS = {
  "look-contractor": {
    stem: "01-look-contractor",
    kind: "mobile",
    run: recordLookContractor,
  },
  "look-tenant": {
    stem: "01-look-tenant",
    kind: "desktop",
    run: recordLookTenant,
  },
  "look-officer": {
    stem: "01-look-officer",
    kind: "desktop",
    run: recordLookOfficer,
  },
  "quiz-contractor-starts": {
    stem: "02-quiz-contractor-starts",
    kind: "mobile",
    run: recordQuizContractorStarts,
  },
  "quiz-contractor-returns": {
    stem: "02-quiz-contractor-returns",
    kind: "mobile",
    run: recordQuizContractorReturns,
  },
  "quiz-tenant-sees": {
    stem: "02-quiz-tenant-sees-progress",
    kind: "desktop",
    run: recordQuizTenantSees,
  },
  "quiz-officer-completes": {
    stem: "02-quiz-officer-completes",
    kind: "desktop",
    run: recordQuizOfficerCompletes,
  },
  "quiz-officer-locks": {
    stem: "02-quiz-officer-locks-screener",
    kind: "desktop",
    run: recordQuizOfficerLocks,
  },
};

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const arg = process.argv[2] ?? "all";
  const ids = arg === "all" ? Object.keys(CLIPS) : [arg];
  for (const id of ids) {
    const clip = CLIPS[id];
    if (!clip) {
      throw new Error(
        `Unknown clip "${id}". Use one of: ${Object.keys(CLIPS).join(", ")}`,
      );
    }
    console.log(`Recording ${id} → ${clip.stem}.mp4 (${clip.kind})`);
    await recordClip(clip.stem, clip.run, clip.kind);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
