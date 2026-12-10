/**
 * Regenerates reviews/sharing/content-schema.csv from the live catalogue.
 * Run: node scripts/export-content-schema.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const BUILD_ON_SITE = new Set([
  "Integrated Facilities Management Pre-Renovation Briefing",
  "Airport Passes & Hoarding Installation",
  "Temporary Power Request",
  "QP Assessment: FSC / MAA / Temporary Fire Permit",
  "Renovation Works & Site Monitoring",
]);

const CHAPTERS = {
  setup: [
    {
      id: "access",
      title: "Access for the team",
      match: (stage) => stage === "Tenancy Platform Onboarding",
    },
    {
      id: "align",
      title: "Approving the design",
      match: (stage) =>
        stage === "Pre-Kickoff" ||
        stage === "Kickoff" ||
        stage === "Post-Kickoff" ||
        stage === "Design Review",
    },
    {
      id: "permits",
      title: "Permits to start work",
      match: (stage) => stage === "Permit Application",
    },
  ],
  build: [
    {
      id: "take-unit",
      title: "Collecting the keys",
      match: (stage) => stage === "Handover",
    },
    {
      id: "on-site",
      title: "The fit-out on site",
      match: (_stage, step) => BUILD_ON_SITE.has(step),
    },
    {
      id: "clear",
      title: "Getting ready to open",
      match: (stage, step) =>
        stage === "Renovation" && !BUILD_ON_SITE.has(step),
    },
  ],
  operate: [
    {
      id: "after-opening",
      title: "After opening day",
      match: (stage) => stage === "Opening",
    },
    {
      id: "reports",
      title: "Service reports",
      match: (_stage, step) =>
        step === "Regular Servicing Reporting" ||
        step === "Pest Control Reporting" ||
        step === "Air Handling Unit Servicing Reporting",
    },
    {
      id: "declarations",
      title: "Declarations",
      match: (_stage, step) =>
        step === "Annual Fire Safety Declaration & Training" ||
        step === "Monthly Sales Declaration",
    },
  ],
  exit: [
    {
      id: "plan",
      title: "Before leaving",
      match: (_stage, step) =>
        [
          "Unit Documents Gathered & Shared",
          "Reinstatement Requirements & Plan Alignment",
          "Reinstatement Permit Submission via OneCalendar",
          "Multi-Party Review by Changi Airport Group Stakeholders",
        ].includes(step),
    },
    {
      id: "reinstate",
      title: "Putting the unit back",
      match: (_stage, step) =>
        [
          "Pre-Reinstatement Works",
          "Point of Sales Removal",
          "Structured Cabling Disconnection (Terminal 3)",
          "Reinstatement Works",
        ].includes(step),
    },
    {
      id: "hand-back",
      title: "Handing the unit back",
      match: (_stage, step) =>
        [
          "Pre-Takeover Inspection",
          "Takeover Meeting",
          "Post-Takeover Closure Announcement",
          "Security Deposit Release & Utility Bill Settlement",
        ].includes(step),
    },
  ],
};

const PTW_PACK = new Set([
  "Renovation (Terminal) Permit",
  "Ceiling Permit",
  "Fire Alarm Isolation / Sprinkler Draining Permit",
  "Hotwork Permit",
  "Architectural Changes & Authority Approvals",
  "MEP Changes Permit",
  "BIM Model Submission",
  "Structured Cabling (T3 Tenant Telephone Lines) Permit",
  "Structured Cabling Indoor/Outdoor Permit",
  "Telco Cabling Permit",
  "Catwalk Access Permit (Terminal 4)",
  "Renovation (Terminal – Additional) Permit",
  "Skytrain Permit-To-Work",
  "Airside Work Permit",
  "T4 Transit Area Security Requirements",
]);

const PTW_HOST = "Submit Combined Permit To Work Application";

function chapterFor(phaseId, stage, step) {
  const group = CHAPTERS[phaseId]?.find((g) => g.match(stage, step));
  return group ?? { id: "", title: "" };
}

function extractQuotedMap(source, startMarker) {
  const start = source.indexOf(startMarker);
  if (start < 0) throw new Error(`Missing ${startMarker}`);
  let i = source.indexOf("{", start);
  let depth = 0;
  let end = i;
  for (; end < source.length; end++) {
    const ch = source[end];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        end++;
        break;
      }
    }
  }
  const block = source.slice(i, end);
  const map = {};
  const re = /"([^"]+)"\s*:\s*"((?:\\.|[^"\\])*)"/g;
  let m;
  while ((m = re.exec(block))) map[m[1]] = m[2].replace(/\\"/g, '"');
  return map;
}

function extractLeads(source) {
  const start = source.indexOf("const LEADS: Record<Role, Record<string, string>> = {");
  if (start < 0) throw new Error("Missing LEADS");
  const roles = {};
  for (const role of ["tenant", "contractor", "officer"]) {
    const marker = `${role}: {`;
    const from = source.indexOf(marker, start);
    roles[role] = extractQuotedMap(source.slice(from), marker);
  }
  return roles;
}

function parsePhases(source) {
  const start = source.indexOf("export const PHASES: Phase[] = [");
  const end = source.indexOf("export type DocType", start);
  const body = source.slice(start, end);
  const lines = body.split("\n");

  const rows = [];
  let phaseId = "";
  let stageName = "";
  let current = null;

  const flush = () => {
    if (current) rows.push(current);
    current = null;
  };

  for (const line of lines) {
    const phase = line.match(/^\s{4}id: "(setup|build|operate|exit)",/);
    if (phase) {
      flush();
      phaseId = phase[1];
      stageName = "";
      continue;
    }

    const stage = line.match(/^\s{8}name: "([^"]+)",/);
    if (stage) {
      flush();
      stageName = stage[1];
      continue;
    }

    const step = line.match(/^\s{12}name: "([^"]+)",/);
    if (step) {
      flush();
      const ch = chapterFor(phaseId, stageName, step[1]);
      current = {
        phaseId,
        stageName,
        stepName: step[1],
        chapterId: ch.id,
        chapterTitle: ch.title,
        hideFrom: "",
        whenSlugs: "",
      };
      continue;
    }

    if (!current) continue;

    const hide = line.match(/hideFrom: \[([^\]]*)\]/);
    if (hide) {
      current.hideFrom = hide[1]
        .split(",")
        .map((s) => s.replace(/["\s]/g, ""))
        .filter(Boolean)
        .join("|");
    }

    const slugs = line.match(/whenSlugs: \[([^\]]*)\]/);
    if (slugs) {
      current.whenSlugs = slugs[1]
        .split(",")
        .map((s) => s.replace(/["\s]/g, ""))
        .filter(Boolean)
        .join("|");
    }
  }
  flush();
  return rows;
}

function csvEscape(value) {
  const s = value ?? "";
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const data = readFileSync(join(root, "src/lib/tenancy-data.ts"), "utf8");
const copy = readFileSync(join(root, "src/lib/process-v10-copy.ts"), "utf8");
const titles = {
  ...extractQuotedMap(copy, "const TITLES: Record<string, string> = {"),
  ...extractQuotedMap(copy, "const PERMIT_TITLES: Record<string, string> = {"),
};
const leads = extractLeads(copy);
const rows = parsePhases(data);

const header = [
  "catalogueKey",
  "phaseId",
  "chapterId",
  "chapterTitle",
  "stageName",
  "stepName",
  "uiSurface",
  "hideFrom",
  "whenSlugs",
  "setDecision",
  "draftTitle",
  "title",
  "draftLeadTenant",
  "leadTenant",
  "draftLeadContractor",
  "leadContractor",
  "draftLeadOfficer",
  "leadOfficer",
  "bulletsTenant",
  "bulletsContractor",
  "bulletsOfficer",
  "alsoTextTenant",
  "alsoTextContractor",
  "alsoTextOfficer",
  "copyStatus",
  "notes",
];

const out = [header.join(",")];
for (const row of rows) {
  const key = `${row.stageName}::${row.stepName}`;
  const uiSurface =
    row.stepName === PTW_HOST
      ? "ptw-pack-host"
      : PTW_PACK.has(row.stepName)
        ? "folded-into-ptw-pack"
        : "step-card";
  const draftTitle = titles[key] ?? titles[row.stepName] ?? "";
  out.push(
    [
      key,
      row.phaseId,
      row.chapterId,
      row.chapterTitle,
      row.stageName,
      row.stepName,
      uiSurface,
      row.hideFrom,
      row.whenSlugs,
      "",
      draftTitle,
      "",
      leads.tenant[key] ?? "",
      "",
      leads.contractor[key] ?? "",
      "",
      leads.officer[key] ?? "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
    ]
      .map(csvEscape)
      .join(","),
  );
}

const dest = join(root, "reviews/sharing/content-schema.csv");
writeFileSync(dest, `${out.join("\n")}\n`);
console.log(`Wrote ${rows.length} rows to ${dest}`);
