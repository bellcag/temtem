/**
 * Ask TeMPo AI (v45) flow screenshots, one folder per flow.
 *
 *   PLAYWRIGHT_BROWSERS_PATH=~/Library/Caches/ms-playwright node scripts/capture-ask-flows.mjs 1
 *
 * Captures the published v45 cut by default. A local Vite server works for
 * screens without replies; StrictMode cancels the reply timer in dev.
 * Writes PNGs to screens/ask-tempo-v45/<flow>/<step>/<device>/<role>/.
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "screens", "ask-tempo-v45");
const BASE = process.env.PROTO_URL ?? "https://bellcag.github.io/temtem/v45";

const DEVICES = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};
const ROLES = ["tenant", "officer"];
const QUESTION = "What are the key permit requirements for F&B tenants at T3?";

function sampleThreads() {
  const now = Date.now();
  const ago = (h) => new Date(now - h * 3600_000).toISOString();
  const pair = (id, text, at) => [
    { id: `${id}-u`, role: "user", text, at },
    {
      id: `${id}-a`,
      role: "assistant",
      kind: "answer",
      text: "For renovation at this unit, start with a Permit to Work.",
      at: new Date(new Date(at).getTime() + 60_000).toISOString(),
    },
  ];
  return [
    {
      id: "flow5-fnb",
      title: "Key permit requirements for F&B…",
      unitId: "all",
      mode: "unit",
      terminal: "all",
      zone: "all",
      tenancyType: "all",
      messages: pair("flow5-fnb", QUESTION, ago(1)),
      updatedAt: ago(1),
    },
    {
      id: "flow5-hoarding",
      title: "What hoarding height should we…",
      unitId: "u-301",
      mode: "unit",
      terminal: "all",
      zone: "all",
      tenancyType: "all",
      messages: pair("flow5-hoarding", "What hoarding height should we use?", ago(5)),
      updatedAt: ago(5),
    },
    {
      id: "flow5-hot",
      title: "Hot works for welding in our…",
      unitId: "all",
      mode: "attributes",
      terminal: "T3",
      zone: "Airside",
      tenancyType: "F&B",
      messages: pair("flow5-hot", "Walk me through hot works for welding.", ago(26)),
      updatedAt: ago(26),
    },
  ];
}

async function session(browser, device, role, start = "/home-v45", { seedChats = false } = {}) {
  const context = await browser.newContext(DEVICES[device]);
  const page = await context.newPage();
  if (seedChats) {
    const threads = sampleThreads();
    await page.addInitScript(
      ({ threads, role }) => {
        localStorage.setItem("tempo:signed-in", "1");
        localStorage.setItem("tempo:role", role);
        localStorage.setItem("tempo:v45-chats", JSON.stringify(threads));
        localStorage.setItem("tempo:v45-chat-list", "shown");
      },
      { threads, role },
    );
  }
  await page.goto(`${BASE}${start}?role=${role}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  return { context, page };
}

function shooter(flow, device, role) {
  const dir = path.join(OUT, flow, device, role);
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

async function waitForReply(page) {
  await page.getByRole("button", { name: /copy/i }).last().waitFor({ state: "visible", timeout: 15000 });
  await page.waitForTimeout(400);
}

const FLOWS = {
  "1": {
    folder: "flow-1-open-ask-tempo-ai",
    async run(browser, device, role) {
      const flow = this.folder;

      {
        const shot = shooter(`${flow}/a-from-home-input`, device, role);
        const { context, page } = await session(browser, device, role);
        await shot(page, "home-dashboard");
        const input = page.locator("input[placeholder^='Ask about permits']").first();
        await input.click();
        await input.fill(QUESTION);
        await shot(page, "home-question-typed");
        await input.press("Enter");
        await page.waitForURL(/chat-v45/);
        await page.waitForTimeout(250);
        await shot(page, "chat-opens-thinking");
        await waitForReply(page);
        await shot(page, "chat-answer");
        await context.close();
      }

      {
        const shot = shooter(`${flow}/b-from-side-menu`, device, role);
        const { context, page } = await session(browser, device, role);
        if (device === "mobile") {
          await page.getByRole("button", { name: "Open menu" }).click();
          await page.waitForTimeout(400);
          await shot(page, "menu-open");
        } else {
          await shot(page, "menu-open");
        }
        await page.getByRole("link", { name: "Ask TeMPo AI" }).locator("visible=true").first().click();
        await page.waitForURL(/chat-v45/);
        await page.waitForTimeout(500);
        await shot(page, "new-chat-empty");
        await context.close();
      }

      if (device === "desktop") {
        const shot = shooter(`${flow}/c-from-collapsed-menu`, device, role);
        const { context, page } = await session(browser, device, role);
        await page.getByRole("button", { name: "Collapse navigation" }).click();
        await page.waitForTimeout(400);
        await shot(page, "menu-collapsed");
        await page.locator("a[href$='/chat-v45']").locator("visible=true").first().click();
        await page.waitForURL(/chat-v45/);
        await page.waitForTimeout(500);
        await shot(page, "new-chat-empty");
        await context.close();
      }
    },
  },
  "2": {
    folder: "flow-2-set-the-scope",
    async run(browser, device, role) {
      const flow = this.folder;
      const trigger = (page, name) => page.getByRole("button", { name: new RegExp(`^${name}\\s+\\S`) }).locator("visible=true").first();
      const option = (page, name) => page.getByRole("option", { name }).locator("visible=true").first();
      const ask = async (page) => {
        const box = page.getByPlaceholder("Ask about this tenancy").locator("visible=true").first();
        await box.fill(QUESTION);
        await box.press("Enter");
        await waitForReply(page);
      };

      {
        const shot = shooter(`${flow}/a-by-unit`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await shot(page, "new-chat-all-units");
        await trigger(page, "Unit").click();
        await page.waitForTimeout(300);
        await shot(page, "unit-list-open");
        await page.getByPlaceholder("Search LMS units").locator("visible=true").first().fill("T3");
        await shot(page, "unit-list-searched");
        await page.getByRole("option").locator("visible=true").nth(0).click();
        await shot(page, "unit-picked");
        await ask(page);
        await shot(page, "answer-for-unit");
        await context.close();
      }

      {
        const shot = shooter(`${flow}/b-by-attributes`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await page.getByRole("button", { name: "Attributes", exact: true }).locator("visible=true").first().click();
        await shot(page, "attributes-tab");
        await trigger(page, "Terminal").click();
        await shot(page, "terminal-list-open");
        await option(page, "T3").click();
        await trigger(page, "Zone").click();
        await option(page, "Airside").click();
        await trigger(page, "Tenancy type").click();
        await shot(page, "type-list-open");
        await option(page, "F&B").click();
        await shot(page, "attributes-picked");
        await ask(page);
        await shot(page, "answer-for-attributes");
        await context.close();
      }
    },
  },
  "3": {
    folder: "flow-3-ask-a-question",
    async run(browser, device, role) {
      const flow = this.folder;
      const box = (page) => page.getByPlaceholder("Ask about this tenancy").locator("visible=true").first();
      const trigger = (page, name) => page.getByRole("button", { name: new RegExp(`^${name}\\s+\\S`) }).locator("visible=true").first();
      const option = (page, name) => page.getByRole("option", { name }).locator("visible=true").first();
      const send = async (page, shot) => {
        await box(page).press("Enter");
        await page.waitForTimeout(150);
        await shot(page, "question-sent-thinking");
        await waitForReply(page);
        await shot(page, "answer");
      };

      {
        const shot = shooter(`${flow}/a-type-a-question`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await box(page).click();
        await shot(page, "empty-box");
        await box(page).fill(QUESTION);
        await shot(page, "question-typed");
        await send(page, shot);
        await context.close();
      }

      {
        const shot = shooter(`${flow}/b-tap-a-suggested-prompt`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await shot(page, "suggested-prompts");
        await page.getByRole("button", { name: "Hot work permit" }).locator("visible=true").first().click();
        await shot(page, "prompt-fills-the-box");
        await send(page, shot);
        await context.close();
      }

      {
        const shot = shooter(`${flow}/c-prompts-follow-the-scope`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await page.getByRole("button", { name: "Attributes", exact: true }).locator("visible=true").first().click();
        await trigger(page, "Terminal").click();
        await option(page, "T1").click();
        await trigger(page, "Tenancy type").click();
        await option(page, "F&B").click();
        await shot(page, "prompts-for-t1-fnb");
        await trigger(page, "Tenancy type").click();
        await option(page, "Retail").click();
        await shot(page, "prompts-for-t1-retail");
        await context.close();
      }
    },
  },
  "4": {
    folder: "flow-4-get-an-answer",
    async run(browser, device, role) {
      const flow = this.folder;
      const box = (page) => page.getByPlaceholder("Ask about this tenancy").locator("visible=true").first();
      const askAndWait = async (page, question) => {
        await box(page).fill(question);
        await box(page).press("Enter");
        await waitForReply(page);
      };

      {
        const shot = shooter(`${flow}/a-normal-answer`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await askAndWait(page, QUESTION);
        await shot(page, "answer-with-sources");
        await page.getByRole("button", { name: /\d+ Sources?/i }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "sources-open");
        await page
          .getByRole("region", { name: "Sources" })
          .locator("visible=true")
          .first()
          .getByRole("button")
          .filter({ hasText: /Renovation Requirements|Tenant Design|SFA Licence|Fire Safety/ })
          .first()
          .click();
        await page.waitForTimeout(600);
        await shot(page, "document-preview");
        await context.close();
      }

      {
        const shot = shooter(`${flow}/b-conflict`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await askAndWait(page, "What hoarding height should we use?");
        await shot(page, "conflict-answer");
        await context.close();
      }

      {
        const shot = shooter(`${flow}/c-off-topic`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await askAndWait(page, "What's the weather today?");
        await shot(page, "off-topic-answer");
        await context.close();
      }

      {
        const shot = shooter(`${flow}/d-not-found`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await askAndWait(page, "Where is the loading bay for our unit?");
        await shot(page, "not-found-answer");
        await context.close();
      }

      if (role === "officer") {
        const shot = shooter(`${flow}/e-search-accuracy`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await askAndWait(page, QUESTION);
        await page.getByRole("button", { name: /\d+ Sources?/i }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "sources-tab");
        await page.getByRole("tab", { name: /Document Search Accuracy|Search Accuracy/i }).locator("visible=true").first().click();
        await page.waitForTimeout(500);
        await shot(page, "search-accuracy-tab");
        await context.close();
      }
    },
  },
  "5": {
    folder: "flow-5-manage-chats",
    async run(browser, device, role) {
      const flow = this.folder;
      const openMobileList = async (page) => {
        if (device !== "mobile") return;
        await page.getByRole("button", { name: "Chats" }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
      };

      {
        const shot = shooter(`${flow}/a-use-the-chat-list`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45", { seedChats: true });
        await openMobileList(page);
        await shot(page, "list-with-chats");
        if (device === "desktop") {
          const row = page.getByRole("navigation", { name: "Chats" }).locator("li").nth(1);
          await row.hover();
          await page.waitForTimeout(250);
          await shot(page, "delete-on-hover");
        }
        await page
          .getByRole("navigation", { name: "Chats" })
          .getByRole("button", { name: /hoarding height/i })
          .locator("visible=true")
          .first()
          .click();
        await page.waitForTimeout(500);
        await shot(page, "reopen-a-chat");
        await context.close();
      }

      {
        const shot = shooter(`${flow}/b-start-a-new-chat`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45", { seedChats: true });
        await openMobileList(page);
        await page
          .getByRole("navigation", { name: "Chats" })
          .getByRole("button", { name: /hoarding height/i })
          .locator("visible=true")
          .first()
          .click();
        await page.waitForTimeout(500);
        await shot(page, "scoped-chat-open");
        if (device === "mobile") {
          await page.getByRole("button", { name: "New chat" }).locator("visible=true").first().click();
        } else {
          await page.getByRole("navigation", { name: "Chats" }).getByRole("button", { name: "New chat", exact: true }).click();
        }
        await page.waitForTimeout(500);
        await shot(page, "new-chat-keeps-scope");
        await context.close();
      }

      if (device === "desktop") {
        const shot = shooter(`${flow}/c-hide-the-list`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45", { seedChats: true });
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
      const box = (page) => page.getByPlaceholder("Ask about this tenancy").locator("visible=true").first();
      const openAccuracy = async (page) => {
        if (device === "mobile") {
          await page.getByRole("button", { name: "More chat actions" }).locator("visible=true").first().click();
          await page.waitForTimeout(250);
          await page.getByRole("menuitem", { name: /Document Search Accuracy/i }).locator("visible=true").first().click();
        } else {
          await page.getByRole("button", { name: "Show sources" }).locator("visible=true").first().click();
          await page.waitForTimeout(300);
          await page.getByRole("tab", { name: /Document Search Accuracy|Search Accuracy/i }).locator("visible=true").first().click();
        }
        await page.waitForTimeout(400);
      };

      {
        const shot = shooter(`${flow}/a-open-search-accuracy`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        if (device === "desktop") {
          await shot(page, "collapsed-sources-panel");
          await page.getByRole("button", { name: "Show sources" }).locator("visible=true").first().click();
          await page.waitForTimeout(400);
          await shot(page, "sources-tab-open");
          await page.getByRole("tab", { name: /Document Search Accuracy|Search Accuracy/i }).locator("visible=true").first().click();
          await page.waitForTimeout(400);
          await shot(page, "search-accuracy-tab");
        } else {
          await shot(page, "chat-before-menu");
          await openAccuracy(page);
          await shot(page, "search-accuracy-sheet");
        }
        await context.close();
      }

      {
        const shot = shooter(`${flow}/b-no-search-yet`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await openAccuracy(page);
        await shot(page, "no-search-yet");
        await context.close();
      }

      {
        const shot = shooter(`${flow}/c-ranked-documents`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await box(page).fill(QUESTION);
        await box(page).press("Enter");
        await waitForReply(page);
        if (device === "mobile") {
          await openAccuracy(page);
        } else {
          await page.getByRole("button", { name: /\d+ Sources?/i }).locator("visible=true").first().click();
          await page.waitForTimeout(300);
          await page.getByRole("tab", { name: /Document Search Accuracy|Search Accuracy/i }).locator("visible=true").first().click();
          await page.waitForTimeout(400);
        }
        await shot(page, "ranked-with-scores");
        await page
          .getByRole("region", { name: /Document Search Accuracy|Sources/i })
          .locator("visible=true")
          .first()
          .getByRole("button", { name: "View" })
          .first()
          .click();
        await page.waitForTimeout(600);
        await shot(page, "document-preview");
        await context.close();
      }

      {
        const shot = shooter(`${flow}/d-no-matching-documents`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await box(page).fill("zzzzzxqwertyfoobar nonsense query");
        await box(page).press("Enter");
        await waitForReply(page);
        await openAccuracy(page);
        await shot(page, "no-matching-documents");
        await context.close();
      }
    },
  },
  "7": {
    folder: "flow-7-hide-or-show-the-panel",
    async run(browser, device, role) {
      const flow = this.folder;
      const box = (page) => page.getByPlaceholder("Ask about this tenancy").locator("visible=true").first();

      if (role === "officer" && device === "desktop") {
        const shot = shooter(`${flow}/a-desktop-show-and-hide`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await shot(page, "collapsed-sources-panel");
        await page.getByRole("button", { name: "Show sources" }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "panel-open");
        await page.getByRole("button", { name: "Hide sources" }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "collapsed-again");
        await context.close();
      }

      if (role === "officer") {
        const shot = shooter(`${flow}/b-from-sources-chip`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await box(page).fill(QUESTION);
        await box(page).press("Enter");
        await waitForReply(page);
        await shot(page, "answer-with-chip");
        await page.getByRole("button", { name: /\d+ Sources?/i }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "panel-or-sheet-open");
        if (device === "mobile") {
          await page
            .getByRole("region", { name: /Sources|Document Search Accuracy/i })
            .locator("visible=true")
            .first()
            .getByRole("button", { name: "Close sources" })
            .click();
        } else {
          await page.getByRole("button", { name: "Hide sources" }).locator("visible=true").first().click();
        }
        await page.waitForTimeout(400);
        await shot(page, "closed");
        await context.close();
      }

      if (role === "officer" && device === "mobile") {
        const shot = shooter(`${flow}/c-phone-from-menu`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await shot(page, "chat-with-menu");
        await page.getByRole("button", { name: "More chat actions" }).locator("visible=true").first().click();
        await page.waitForTimeout(250);
        await page.getByRole("menuitem", { name: /Document Search Accuracy/i }).locator("visible=true").first().click();
        await page.waitForTimeout(400);
        await shot(page, "sheet-open");
        await page
          .getByRole("region", { name: /Sources|Document Search Accuracy/i })
          .locator("visible=true")
          .first()
          .getByRole("button", { name: "Close sources" })
          .click();
        await page.waitForTimeout(400);
        await shot(page, "closed");
        await context.close();
      }

      if (role === "tenant") {
        const shot = shooter(`${flow}/d-tenants-no-panel`, device, role);
        const { context, page } = await session(browser, device, role, "/chat-v45");
        await box(page).fill(QUESTION);
        await box(page).press("Enter");
        await waitForReply(page);
        await shot(page, "full-width-chat");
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
