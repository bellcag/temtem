/**
 * Fill Figma screenshot-map slots with capture PNGs.
 *
 *   node scripts/figma-slot-upload.mjs plan <flow-folder> <slots.txt>
 *     slots.txt: one "scenario/device/role/NN=nodeId" per line (from use_figma).
 *     Prints the matched files and writes <slots.txt>.plan.json.
 *   node scripts/figma-slot-upload.mjs post <slots.txt> <batch> <urls.json>
 *     urls.json: the upload_assets response for that batch (nodeIds in plan order).
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BATCH = 60;
const [mode, ...args] = process.argv.slice(2);

if (mode === "plan") {
  const [flow, slotsFile] = args;
  const dir = path.join(ROOT, "screens", "ask-tempo-v46", flow);
  const rows = readFileSync(slotsFile, "utf8").trim().split("\n").map((line) => line.split("="));
  const plan = [];
  const missing = [];
  for (const [slot, nodeId] of rows) {
    const parts = slot.split("/");
    const step = parts.pop();
    const folder = path.join(dir, ...parts);
    let file;
    try {
      file = readdirSync(folder).find((name) => name.startsWith(`${step}-`) && name.endsWith(".png"));
    } catch {}
    if (file) plan.push({ slot, nodeId, file: path.join(folder, file) });
    else missing.push(slot);
  }
  writeFileSync(`${slotsFile}.plan.json`, JSON.stringify(plan, null, 1));
  for (let i = 0; i < plan.length; i += BATCH) {
    console.log(`batch ${i / BATCH}: ${JSON.stringify(plan.slice(i, i + BATCH).map((p) => p.nodeId))}`);
  }
  console.log(`matched ${plan.length}, missing ${missing.length}${missing.length ? `: ${missing.join(", ")}` : ""}`);
} else if (mode === "post") {
  const [slotsFile, batch, urlsFile] = args;
  const plan = JSON.parse(readFileSync(`${slotsFile}.plan.json`, "utf8")).slice(Number(batch) * BATCH, (Number(batch) + 1) * BATCH);
  // urls file: one upload id per line, in nodeIds order. pageId is the currentPageId sent to upload_assets.
  const pageId = process.env.PAGE_ID ?? "22:278";
  const ids = readFileSync(urlsFile, "utf8").trim().split(/\s+/);
  if (ids.length !== plan.length) throw new Error(`${ids.length} ids for ${plan.length} slots`);
  let ok = 0;
  await Promise.all(
    plan.map(async (item, index) => {
      const url = `https://mcp.figma.com/mcp/upload/${ids[index]}/submit?scaleMode=FILL&currentPageId=${encodeURIComponent(pageId)}`;
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "image/png" }, body: readFileSync(item.file) });
      if (!res.ok) throw new Error(`${item.slot}: ${res.status} ${await res.text()}`);
      ok += 1;
    }),
  );
  console.log(`posted ${ok}/${plan.length}`);
}
