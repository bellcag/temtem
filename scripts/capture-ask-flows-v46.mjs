/**
 * Ask TeMPo AI (v46) flow screenshots, one folder per flow. Flow numbers match v45; Flow 2 is removed.
 *
 *   PLAYWRIGHT_BROWSERS_PATH=~/Library/Caches/ms-playwright node scripts/capture-ask-flows-v46.mjs 4
 *   ONLY=c-clarification node scripts/capture-ask-flows-v46.mjs 4   # scenario folders starting with this
 *
 * Captures the published v46 cut by default. StrictMode cancels the reply timer in dev.
 * Writes PNGs to screens/ask-tempo-v46/<flow>/<scenario>/<device>/<role>/.
 */
import { chromium } from "playwright";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "screens", "ask-tempo-v46");
const BASE = process.env.PROTO_URL ?? "https://bellcag.github.io/temtem/v46";

const DEVICES = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};
const ROLES = ["tenant", "officer"];
const ONLY = process.env.ONLY;
const want = (scenario) => !ONLY || scenario.startsWith(ONLY);

const Q = {
  normal: "What must a Letter of Indemnity say about the work location?",
  faq: "When are noisy works allowed?",
  clarify: "What hoarding do I need for the fit-out?",
  conflict: "How long do approvals take?",
  offTopic: "What's the weather like at T3 today?",
  notFound: "Is there overnight parking near our shop?",
};

const LAYOUT_QUESTIONS = [
  ["fact", Q.normal],
  ["checklist", "What must a Letter of Indemnity include?"],
  ["checklist-long", "What must the Risk Assessment include?"],
  ["steps", "How do I begin renovation works?"],
  ["steps-paths", "How do I report maintenance or safety incidents?"],
  ["conditional", "Can I appoint my own contractor?"],
  ["figures", Q.faq],
  ["figures-table", "Who should I contact for QSM, ONE Changi App, Salesforce, and airport-pass support?"],
  ["combined", "Do hot works need a permit, and when are noisy works allowed?"],
];

function sampleThreads() {
  const now = Date.now();
  const ago = (h) => new Date(now - h * 3600_000).toISOString();
  const thread = (id, title, question, answer, hours) => ({
    id,
    title,
    unitId: "all",
    updatedAt: ago(hours),
    messages: [
      { id: `${id}-u`, role: "user", text: question, at: ago(hours) },
      { id: `${id}-a`, role: "assistant", kind: "answer", text: answer, at: new Date(new Date(ago(hours)).getTime() + 60_000).toISOString() },
    ],
  });
  return [
    thread("flow5-loi", "What must a Letter of Indemnity…", "What must a Letter of Indemnity include?", "A Letter of Indemnity passes when it uses the latest form, names the right unit and work period, and is signed and stamped.", 1),
    thread("flow5-noisy", "When are noisy works allowed?", Q.faq, "Noisy works are allowed only outside operating hours.", 5),
    thread("flow5-hot", "Do hot works need a permit…", "Do hot works need a permit?", "Yes. Hot works need a Hot Work Permit before they start.", 26),
  ];
}

async function session(browser, device, role, start = "/chat-v46", { seedChats = false } = {}) {
  const context = await browser.newContext({ ...DEVICES[device], acceptDownloads: true });
  const page = await context.newPage();
  if (seedChats) {
    await page.addInitScript(
      ({ threads, role }) => {
        localStorage.setItem("tempo:signed-in", "1");
        localStorage.setItem("tempo:role", role);
        localStorage.setItem("tempo:v46-chats", JSON.stringify(threads));
        localStorage.setItem("tempo:v46-chat-list", "shown");
      },
      { threads: sampleThreads(), role },
    );
  }
  await page.goto(`${BASE}${start}?role=${role}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  return { context, page };
}

function shooter(flow, device, role) {
  const dir = path.join(OUT, flow, device, role);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  let n = 0;
  return async (page, name) => {
    n += 1;
    await page.waitForTimeout(350);
    const file = path.join(dir, `${String(n).padStart(2, "0")}-${name}.png`);
    await page.screenshot({ path: file });
    console.log(path.relative(ROOT, file));
  };
}

const box = (page) => page.getByPlaceholder("Ask about this tenancy").locator("visible=true").first();

const copies = (page) => page.getByRole("button", { name: /^cop(y|ied)$/i }).locator("visible=true");

async function waitForReply(page, before = 0) {
  await page.waitForFunction(
    (n) => [...document.querySelectorAll("button[aria-label='Copy'],button[aria-label='Copied']")].filter((b) => b.offsetParent).length > n,
    before,
    { timeout: 15000 },
  );
  await page.waitForTimeout(400);
}

async function waitForClarify(page) {
  await page.getByText("Clarification questions").last().waitFor({ state: "visible", timeout: 15000 });
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Skip", exact: true }).locator("visible=true").last().scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
}

async function ask(page, question) {
  await box(page).fill(question);
  await box(page).press("Enter");
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pick = (page, label) =>
  page.getByRole("button", { name: new RegExp(`^(\\d+\\s*)?${escape(label)}$`) }).locator("visible=true").last();

const accuracyTab = (page) => page.getByRole("tab", { name: /Document Search Accuracy|Search Accuracy/i }).locator("visible=true").first();

async function openAccuracy(page, device) {
  if (device === "mobile") {
    const sources = page.getByRole("button", { name: /\d+ Sources?/i }).locator("visible=true").first();
    if (await sources.count()) {
      await sources.click();
      await page.waitForTimeout(300);
      const tab = accuracyTab(page);
      if (await tab.count()) await tab.click();
    }
  } else {
    await page.getByRole("button", { name: "Show sources" }).locator("visible=true").first().click();
    await page.waitForTimeout(300);
    await accuracyTab(page).click();
  }
  await page.waitForTimeout(400);
}

const FLOWS = {
  "1": {
    folder: "flow-1-open-ask-tempo-ai",
    async run(browser, device, role) {
      const flow = this.folder;

      if (want("a-from-home-input")) {
        const shot = shooter(`${flow}/a-from-home-input`, device, role);
        const { context, page } = await session(browser, device, role, "/home-v46");
        await shot(page, "home-dashboard");
        const input = page.locator("input[placeholder^='Ask about permits']").first();
        await input.click();
        await input.fill(Q.normal);
        await shot(page, "home-question-typed");
        await input.press("Enter");
        await page.waitForURL(/chat-v46/);
        await page.waitForTimeout(250);
        await shot(page, "chat-opens-thinking");
        await waitForReply(page);
        await shot(page, "chat-answer");
        await context.close();
      }

      if (want("b-from-side-menu")) {
        const shot = shooter(`${flow}/b-from-side-menu`, device, role);
        const { context, page } = await session(browser, device, role, "/home-v46");
        if (device === "mobile") {
          await page.getByRole("button", { name: "Open menu" }).click();
          await page.waitForTimeout(400);
        }
        await shot(page, "menu-open");
        await page.getByRole("link", { name: "Ask TeMPo AI" }).locator("visible=true").first().click();
        await page.waitForURL(/chat-v46/);
        await page.waitForTimeout(500);
        await shot(page, "new-chat-empty");
        await context.close();
      }

      if (device === "desktop" && want("c-from-collapsed-menu")) {
        const shot = shooter(`${flow}/c-from-collapsed-menu`, device, role);
        const { context, page } = await session(browser, device, role, "/home-v46");
        await page.getByRole("button", { name: "Collapse navigation" }).click();
        await page.waitForTimeout(400);
        await shot(page, "menu-collapsed");
        await page.locator("a[href$='/chat-v46']").locator("visible=true").first().click();
        await page.waitForURL(/chat-v46/);
        await page.waitForTimeout(500);
        await shot(page, "new-chat-empty");
        await context.close();
      }
    },
  },
  "3": {
    folder: "flow-3-ask-a-question",
    async run(browser, device, role) {
      const flow = this.folder;
      const send = async (page, shot) => {
        await box(page).press("Enter");
        await page.waitForTimeout(150);
        await shot(page, "question-sent-thinking");
        await waitForReply(page);
        await shot(page, "answer");
      };

      if (want("a-type-a-question")) {
        const shot = shooter(`${flow}/a-type-a-question`, device, role);
        const { context, page } = await session(browser, device, role);
        await box(page).click();
        await shot(page, "empty-box");
        await box(page).fill(Q.normal);
        await shot(page, "question-typed");
        await send(page, shot);
        await context.close();
      }

      if (want("b-tap-a-suggested-prompt")) {
        const shot = shooter(`${flow}/b-tap-a-suggested-prompt`, device, role);
        const { context, page } = await session(browser, device, role);
        await shot(page, "suggested-prompts");
        await page.getByRole("button", { name: "Noisy works" }).locator("visible=true").first().click();
        await shot(page, "prompt-fills-the-box");
        await send(page, shot);
        await context.close();
      }

      if (want("c-edit-a-sent-message")) {
        const shot = shooter(`${flow}/c-edit-a-sent-message`, device, role);
        const at = new Date().toISOString();
        const threads = [
          {
            id: "ask-edit-message",
            title: "What must a Letter of Indemnity say about the work location?",
            unitId: "all",
            mode: "unit",
            terminal: "all",
            zone: "all",
            tenancyType: "all",
            messages: [
              { id: "edit-u", role: "user", text: Q.normal, at },
              { id: "edit-a", role: "assistant", kind: "answer", text: "Location of work area is stated and is specific to the unit (unit number), not a general location.", at },
            ],
            updatedAt: at,
          },
        ];
        const context = await browser.newContext({ ...DEVICES[device], acceptDownloads: true });
        const page = await context.newPage();
        await page.addInitScript(
          ({ threads, role }) => {
            localStorage.setItem("tempo:signed-in", "1");
            localStorage.setItem("tempo:role", role);
            localStorage.setItem("tempo:v46-chats", JSON.stringify(threads));
            localStorage.setItem("tempo:v46-chat-list", "shown");
          },
          { threads, role },
        );
        await page.goto(`${BASE}/chat-v46?role=${role}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(600);
        if (device === "mobile") {
          await page.getByRole("button", { name: "Chats" }).locator("visible=true").first().click();
          await page.waitForTimeout(400);
        }
        await page.getByRole("button", { name: /letter of indemnity/i }).first().click();
        await page.waitForTimeout(500);
        const bubble = page.locator("div.bg-purple-100").filter({ hasText: Q.normal }).first();
        if (device === "desktop") await bubble.hover();
        else await bubble.click();
        await page.waitForTimeout(250);
        await shot(page, "actions-on-the-bubble");
        await page.getByRole("button", { name: "Edit" }).click();
        await page.waitForTimeout(250);
        await shot(page, "edit-open");
        await page.getByRole("button", { name: "Save" }).click();
        await page.waitForTimeout(250);
        await shot(page, "saved-edited");
        await context.close();
      }
    },
  },
  "5": {
    folder: "flow-5-manage-chats",
    async run(browser, device, role) {
      const flow = this.folder;
      const list = (page) => page.getByRole("navigation", { name: "Chats" }).locator("visible=true").first();
      const openMobileList = async (page) => {
        if (device !== "mobile") return;
        await page.getByRole("button", { name: "Chats" }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
      };

      if (want("a-use-the-chat-list")) {
        const shot = shooter(`${flow}/a-use-the-chat-list`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v46", { seedChats: true });
        await openMobileList(page);
        await shot(page, "list-with-chats");
        if (device === "desktop") {
          await list(page).locator("li").nth(1).hover();
          await page.waitForTimeout(250);
          await shot(page, "delete-on-hover");
        }
        await list(page).getByRole("button", { name: /noisy works/i }).first().click();
        await page.waitForTimeout(500);
        await shot(page, "reopen-a-chat");
        await context.close();
      }

      if (want("b-start-a-new-chat")) {
        const shot = shooter(`${flow}/b-start-a-new-chat`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v46", { seedChats: true });
        await openMobileList(page);
        await list(page).getByRole("button", { name: /noisy works/i }).first().click();
        await page.waitForTimeout(500);
        await shot(page, "chat-open");
        if (device === "mobile") {
          await page.getByRole("button", { name: "New chat" }).locator("visible=true").first().click();
        } else {
          await list(page).getByRole("button", { name: "New chat", exact: true }).click();
        }
        await page.waitForTimeout(500);
        await shot(page, "new-chat");
        await context.close();
      }

      if (device === "desktop" && want("c-hide-the-list")) {
        const shot = shooter(`${flow}/c-hide-the-list`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v46", { seedChats: true });
        await shot(page, "list-open");
        await page.getByRole("button", { name: "Hide chats" }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "list-hidden");
        await context.close();
      }
    },
  },
  "6": {
    folder: "flow-6-check-search-accuracy",
    async run(browser, device, role) {
      if (role !== "officer") return;
      const flow = this.folder;
      const panel = (page) => page.getByRole("region", { name: /Document Search Accuracy|Sources/i }).locator("visible=true").first();

      if (want("a-open-search-accuracy")) {
        const shot = shooter(`${flow}/a-open-search-accuracy`, device, role);
        const { context, page } = await session(browser, device, role);
        if (device === "desktop") {
          await shot(page, "collapsed-sources-panel");
          await page.getByRole("button", { name: "Show sources" }).locator("visible=true").first().click();
          await page.waitForTimeout(400);
          await shot(page, "sources-tab-open");
          await accuracyTab(page).click();
          await page.waitForTimeout(400);
          await shot(page, "search-accuracy-tab");
        } else {
          await shot(page, "chat-before-menu");
          await ask(page, Q.normal);
          await waitForReply(page);
          await openAccuracy(page, device);
          await shot(page, "search-accuracy-sheet");
        }
        await context.close();
      }

      if (want("b-no-search-yet")) {
        const shot = shooter(`${flow}/b-no-search-yet`, device, role);
        const { context, page } = await session(browser, device, role);
        if (device === "desktop") await openAccuracy(page, device);
        await shot(page, "no-search-yet");
        await context.close();
      }

      if (want("c-cited-source")) {
        const shot = shooter(`${flow}/c-cited-source`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.normal);
        await waitForReply(page);
        if (device === "mobile") {
          await openAccuracy(page, device);
        } else {
          await page.getByRole("button", { name: /\d+ Sources?/i }).locator("visible=true").first().click();
          await page.waitForTimeout(300);
          await accuracyTab(page).click();
          await page.waitForTimeout(400);
        }
        await shot(page, "cited-source-with-flag");
        await panel(page).getByRole("button", { name: /^Flag / }).first().click();
        await page.waitForTimeout(400);
        await shot(page, "report-form-from-flag");
        await page.keyboard.press("Escape");
        await page.waitForTimeout(300);
        await panel(page).getByRole("button", { name: "View" }).first().click();
        await page.waitForTimeout(600);
        await shot(page, "document-preview");
        await context.close();
      }

      if (want("d-no-matching-documents")) {
        const shot = shooter(`${flow}/d-no-matching-documents`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.notFound);
        await waitForReply(page);
        await openAccuracy(page, device);
        await shot(page, "no-matching-documents");
        await context.close();
      }
    },
  },
  "7": {
    folder: "flow-7-hide-or-show-the-panel",
    async run(browser, device, role) {
      const flow = this.folder;
      const close = (page) => page.getByRole("button", { name: "Close sources" }).locator("visible=true").first();

      if (role === "officer" && device === "desktop" && want("a-desktop-show-and-hide")) {
        const shot = shooter(`${flow}/a-desktop-show-and-hide`, device, role);
        const { context, page } = await session(browser, device, role);
        await shot(page, "collapsed-sources-panel");
        await page.getByRole("button", { name: "Show sources" }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "panel-open");
        await page.getByRole("button", { name: "Hide sources" }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "collapsed-again");
        await context.close();
      }

      if (role === "officer" && want("b-from-sources-chip")) {
        const shot = shooter(`${flow}/b-from-sources-chip`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.normal);
        await waitForReply(page);
        await shot(page, "answer-with-chip");
        await page.getByRole("button", { name: /\d+ Sources?/i }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "panel-or-sheet-open");
        if (device === "mobile") await close(page).click();
        else await page.getByRole("button", { name: "Hide sources" }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "closed");
        await context.close();
      }

      if (role === "officer" && device === "mobile" && want("c-phone-from-menu")) {
        const shot = shooter(`${flow}/c-phone-from-menu`, device, role);
        const { context, page } = await session(browser, device, role);
        await shot(page, "chat-with-menu");
        await ask(page, Q.normal);
        await waitForReply(page);
        await openAccuracy(page, device);
        await shot(page, "sheet-open");
        await close(page).click();
        await page.waitForTimeout(400);
        await shot(page, "closed");
        await context.close();
      }

      if (role === "tenant" && want("d-tenants-no-panel")) {
        const shot = shooter(`${flow}/d-tenants-no-panel`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.normal);
        await waitForReply(page);
        await shot(page, "full-width-chat");
        await context.close();
      }
    },
  },
  "4": {
    folder: "flow-4-get-an-answer",
    async run(browser, device, role) {
      const flow = this.folder;

      if (want("a-normal-answer")) {
        const shot = shooter(`${flow}/a-normal-answer`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.normal);
        await page.waitForTimeout(150);
        await shot(page, "question-sent-thinking");
        await waitForReply(page);
        await shot(page, "answer-with-sources");
        await page.getByRole("button", { name: /\d+ Sources?/i }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "sources-open");
        await page
          .getByRole("region", { name: /Sources/i })
          .locator("visible=true")
          .first()
          .getByRole("button")
          .filter({ hasText: /Letter of Indemnity|LOI/i })
          .first()
          .click();
        await page.waitForTimeout(600);
        await shot(page, "document-preview");
        await context.close();
      }

      if (want("b-settled-faq")) {
        const shot = shooter(`${flow}/b-settled-faq`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.faq);
        await waitForReply(page);
        await shot(page, "faq-answer");
        await context.close();
      }

      if (want("c-clarification")) {
        const shot = shooter(`${flow}/c-clarification`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.clarify);
        await waitForClarify(page);
        await shot(page, "clarify-terminal");
        await pick(page, "T3").click();
        await page.waitForTimeout(1200);
        await waitForClarify(page);
        await shot(page, "clarify-tenancy-type");
        const beforeAnswer = await copies(page).count();
        await pick(page, "F&B").click();
        await waitForReply(page, beforeAnswer);
        await shot(page, "answer-with-context-line");
        await context.close();
      }

      if (want("c-clarification-skip")) {
        const shot = shooter(`${flow}/c-clarification-skip`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.clarify);
        await waitForClarify(page);
        await pick(page, "Skip").click();
        await page.waitForTimeout(1200);
        await waitForClarify(page);
        await shot(page, "skipped-to-tenancy-type");
        const beforeAnswer = await copies(page).count();
        await pick(page, "Skip").click();
        await waitForReply(page, beforeAnswer);
        await shot(page, "general-answer-both-skipped");
        await context.close();
      }

      if (want("c-clarification-skip-one")) {
        const shot = shooter(`${flow}/c-clarification-skip-one`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.clarify);
        await waitForClarify(page);
        await pick(page, "T3").click();
        await page.waitForTimeout(1200);
        await waitForClarify(page);
        const beforeAnswer = await copies(page).count();
        await pick(page, "Skip").click();
        await waitForReply(page, beforeAnswer);
        await shot(page, "answer-for-terminal-only");
        await context.close();
      }

      if (want("c-clarification-something-else")) {
        const shot = shooter(`${flow}/c-clarification-something-else`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.clarify);
        await waitForClarify(page);
        await pick(page, "Something else").click();
        await page.waitForTimeout(300);
        await shot(page, "box-ready-for-own-answer");
        await box(page).fill("Terminal 2");
        await shot(page, "own-answer-typed");
        await box(page).press("Enter");
        await page.waitForTimeout(1200);
        await waitForClarify(page);
        await shot(page, "next-step");
        await context.close();
      }

      if (want("d-conflict")) {
        const shot = shooter(`${flow}/d-conflict`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.conflict);
        await waitForReply(page);
        await shot(page, "conflict-answer");
        await context.close();
      }

      if (want("e-off-topic")) {
        const shot = shooter(`${flow}/e-off-topic`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.offTopic);
        await waitForReply(page);
        await shot(page, "off-topic-answer");
        await context.close();
      }

      if (want("f-not-found")) {
        const shot = shooter(`${flow}/f-not-found`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.notFound);
        await waitForReply(page);
        await shot(page, "not-found-answer");
        await context.close();
      }

      if (role === "tenant" && want("h-yes")) {
        const shot = shooter(`${flow}/h-yes`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, "Can I appoint my own contractor?");
        await waitForReply(page);
        await page.locator("article").last().evaluate((node) => node.scrollIntoView({ block: "start" }));
        await shot(page, "yes-with-conditions");
        await context.close();
      }

      if (role === "tenant" && want("h-combined")) {
        const shot = shooter(`${flow}/h-combined`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, "Do hot works need a permit, and when are noisy works allowed?");
        await waitForReply(page);
        await page.locator("article").last().evaluate((node) => node.scrollIntoView({ block: "start" }));
        await shot(page, "combined-start");
        const tall = await page.locator("article").last().evaluate((node) => node.getBoundingClientRect().height > window.innerHeight * 0.6);
        if (tall) {
          await page.locator("article").last().evaluate((node) => node.scrollIntoView({ block: "end" }));
          await shot(page, "combined-end");
        }
        await context.close();
      }

      if (role === "tenant" && want("h-show-fewer")) {
        const shot = shooter(`${flow}/h-show-fewer`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, "What must the Risk Assessment include?");
        await waitForReply(page);
        await page.getByRole("button", { name: /Show all/ }).locator("visible=true").last().click();
        await page.getByRole("button", { name: "Show fewer" }).locator("visible=true").last().waitFor({ timeout: 5000 });
        await page.getByRole("button", { name: "Show fewer" }).locator("visible=true").last().scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        await shot(page, "checklist-expanded-show-fewer");
        await context.close();
      }

      if (role === "tenant" && want("h-answer-layouts")) {
        const shot = shooter(`${flow}/h-answer-layouts`, device, role);
        for (const [name, question] of LAYOUT_QUESTIONS) {
          const { context, page } = await session(browser, device, role);
          await ask(page, question);
          await waitForReply(page);
          await page.locator("article").last().evaluate((node) => node.scrollIntoView({ block: "start" }));
          await shot(page, name);
          const tall = await page.locator("article").last().evaluate((node) => node.getBoundingClientRect().height > window.innerHeight * 0.6);
          if (tall) {
            await page.locator("article").last().evaluate((node) => node.scrollIntoView({ block: "end" }));
            await shot(page, `${name}-end`);
          }
          await context.close();
        }
      }

      if (role === "officer" && want("g-officer-sources")) {
        const shot = shooter(`${flow}/g-officer-sources`, device, role);
        const { context, page } = await session(browser, device, role);
        await ask(page, Q.normal);
        await waitForReply(page);
        await shot(page, "answer-with-report-action");
        await page.getByRole("button", { name: "Download a debug log" }).locator("visible=true").last().click();
        await page.waitForTimeout(400);
        await shot(page, "report-form");
        await page.getByRole("button", { name: "Wrong or missing source" }).click();
        await page.getByRole("dialog").getByRole("checkbox").first().check();
        await shot(page, "report-form-filled");
        await page.keyboard.press("Escape");
        await page.waitForTimeout(300);
        await page.getByRole("button", { name: /\d+ Sources?/i }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "sources-tab");
        await page.getByRole("tab", { name: /Document Search Accuracy|Search Accuracy/i }).locator("visible=true").first().click();
        await page.waitForTimeout(500);
        await shot(page, "search-accuracy-tab");
        await page.getByRole("button", { name: /^Flag / }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "report-form-from-flag");
        await context.close();
      }
    },
  },
};

const which = process.argv.slice(2);
const chromeArm =
  process.env.HOME +
  "/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROME ?? chromeArm,
  headless: true,
});
for (const id of which.length ? which : Object.keys(FLOWS)) {
  const flow = FLOWS[id];
  if (!flow) throw new Error(`No flow ${id}`);
  for (const device of Object.keys(DEVICES)) {
    for (const role of ROLES) await flow.run(browser, device, role);
  }
}
await browser.close();
