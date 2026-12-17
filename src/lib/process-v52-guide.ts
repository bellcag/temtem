import type { Role } from "@/lib/app-state";
import type { V26Card, V26PhaseGuide, V26TellLine } from "@/lib/process-v26-guide";
import type { Unit } from "@/lib/tenancy-data";
import { V52_STEPS, type V52Step } from "@/lib/process-v52-steps";

const PHASES = [
  { sheet: "SetUp", id: "setup", name: "Setup", intro: "Before opening" },
  { sheet: "Build", id: "build", name: "Build", intro: "During the fit-out" },
  { sheet: "Operate", id: "operate", name: "Operate", intro: "While the outlet is open" },
  { sheet: "Exit", id: "exit", name: "Exit", intro: "Leaving the unit" },
] as const;

const WHO: Record<Role, V26TellLine["who"]> = {
  tenant: "Tenant",
  contractor: "Contractor",
  officer: "Project Officer",
};

const INTERNAL = /onedrive|newforma|sharepoint|hard disk|key management system|procurement|customer discovery/i;

/**
 * Document Library addresses for names that appear on a v52 step.
 * The address is the cell hyperlink. The cell text is often only the file name.
 * `internal` follows column G, CAG Internal Only.
 */
const DOCUMENT_LINKS: { name: string; href: string; internal?: boolean }[] = [
  {
    name: "Tenant Contractor Kit",
    href: "https://changiairport-my.sharepoint.com/:b:/r/personal/eileen_tan_hb_changiairport_com/Documents/Working%20folder/Docs/Tenant-Contractor_Kit_Oct25.pdf?d=w53485fe5f3ec44888f3ef982c521b84c&csf=1&web=1&e=feJEIP",
  },
  {
    name: "Joint Site Inspection (JSI) Form",
    href: "https://changiairport.sharepoint.com/:b:/r/sites/OneCalendar/Shared%20Documents/One%20Calendar%20Document%20Repository/3.%20Materials%20relating%20to%20each%20Project%20Category/Terminal,%20Tenant,%20Blanket,%20Ceiling%20Project%20Category/AES%20Isolation%20-%20Joint%20Site%20Inspection%20Form%20JSI_Form_V6_2023.pdf?csf=1&web=1&e=4TebV4",
  },
  {
    name: "Fire Safety Requirements",
    href: "https://changiairport.sharepoint.com/:b:/r/sites/ComTempoSquad/Shared%20Documents/Document%20Library/AES/Policy%20%26%20Requirements/Renovation%20Requirements%20Version%202.0%20Jun%202026%20(1).pdf?d=w0e8eaae30947425ab9213e0bf20ceaff&csf=1&web=1&e=Ckb9TJ",
  },
  {
    name: "Letter of Indemnity (LOI) Template",
    href: "https://changiairport.sharepoint.com/:b:/r/sites/ComTempoSquad/Shared%20Documents/Document%20Library/iFM/Letter%20of%20Indemnity%20(2026).pdf?d=w6173324e49674aac887c68e870b8077b&csf=1&web=1&e=9yMhzE",
  },
  {
    name: "Method Statement Template",
    href: "https://changiairport.sharepoint.com/:b:/r/sites/ComTempoSquad/Shared%20Documents/Document%20Library/iFM/MOS_12-May-2025_1223PM_6zHDyt_003.pdf?d=w5f97a31d346743d3a7d92bbf81a6d06a&csf=1&web=1&e=ddBEkX",
  },
  {
    name: "Risk Assessment Form",
    href: "https://changiairport.sharepoint.com/:b:/r/sites/ComTempoSquad/Shared%20Documents/Document%20Library/iFM/RA_12-May-2025_0206PM_3KUDW0_004.pdf?d=w3d8c100104f74e80a40162cb7bc67f37&csf=1&web=1&e=6YeV1l",
  },
  {
    name: "Renovation Requirements",
    href: "https://changiairport.sharepoint.com/:b:/r/sites/ComTempoSquad/Shared%20Documents/Document%20Library/iFM/Renovation%20Requirements%20Version%202.0%20Jun%202026%20(1).pdf?d=w8a8b502f13384d58befa52eb7416f870&csf=1&web=1&e=bpkkTM",
  },
  {
    name: "Hoarding Plan Template",
    href: "https://changiairport.sharepoint.com/:b:/r/sites/ComTempoSquad/Shared%20Documents/Document%20Library/iFM/WH%20SMITH%20@%20T3%20AS_HOARDING%20PLANS_2026-08-05%20(3).pdf?d=w9feb28aa83b143ba8c8bad7328a43b25&csf=1&web=1&e=Gb49ub",
  },
  {
    name: "Letter of Undertaking (LOU) Template",
    href: "https://changiairport.sharepoint.com/:w:/r/sites/ComTempoSquad/Shared%20Documents/Document%20Library/Comm/Letter%20of%20Undertaking%20Draft.doc?d=w404f2e8b66cc482da9f630d6b1a6e592&csf=1&web=1&e=UmVPBr",
  },
  {
    name: "Application for renewal of Certificate of Fitness (Returning Tenant)",
    href: "https://changiairport.sharepoint.com/:b:/r/sites/ComTempoSquad/Shared%20Documents/Document%20Library/iFM/Certificate_of_Fitness__Renewal__Forms.pdf?d=wac3a5f3fe15a4f1b8b1d190f5af7373d&csf=1&web=1&e=UKHNUu",
  },
  {
    name: "T1 - T4 Basement Direction Guide",
    href: "https://changiairport.sharepoint.com/:b:/r/sites/ComTempoSquad/Shared%20Documents/Document%20Library/iFM/T1%20T2%20T3%20T4%20Basement%20Access%20Directions.pdf?d=w7689b5a4d78b4b77bec26037049388a8&csf=1&web=1&e=YRfs7O",
  },
  {
    name: "Template Email on Quality Service Management (QSM) Training",
    href: "https://changiairport-my.sharepoint.com/:u:/p/deon_jong/IQAmRIKqwzlVRrExYzt6sOy_AXFgsu5-0xnQdWSHZmve0pc?e=VoQaUT",
    internal: true,
  },
];

function linkKey(name: string) {
  return name.replace(/[—–-]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
}

export function v52DocumentHref(name: string, role: Role = "tenant") {
  const hit = DOCUMENT_LINKS.find((row) => linkKey(row.name) === linkKey(name));
  if (!hit || (hit.internal && role !== "officer")) return undefined;
  return hit.href;
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function stepId(step: V52Step) {
  return `v52-${step.no}-${slug(step.step)}`;
}

function scrub(text: string, role: Role) {
  if (role === "officer") return text;
  return text
    .replace(/ from the Key Management System/gi, "")
    .replace(/\b(OneDrive|Newforma|SharePoint|Hard Disk|Key Management System|Procurement|Customer Discovery Insights)\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;])/g, "$1")
    .trim();
}

function namedTerminals(value: string) {
  const parts = value.split(/[^A-Za-z0-9]+/).filter(Boolean);
  if (parts.length === 0 || parts.some((part) => !/^T[1-4]$/.test(part))) return [];
  return parts;
}

function visible(step: V52Step, unit: Unit, role: Role) {
  if (/officer only/i.test(step.audience) && role !== "officer") return false;
  if (step.area === "Landside" && unit.zone !== "Landside") return false;
  if (step.area === "Airside" && unit.zone !== "Airside") return false;
  if (step.unitType === "Retail or F&B" && unit.tenancyType !== "Retail" && unit.tenancyType !== "F&B") {
    return false;
  }
  if (/F&B with cooking/i.test(step.unitType) && unit.tenancyType !== "F&B") return false;
  const terminals = namedTerminals(step.terminal);
  if (terminals.length > 0 && !terminals.includes(unit.terminal)) return false;
  return true;
}

function because(step: V52Step) {
  const tags: string[] = [];
  for (const why of [step.unitTypeWhy, step.areaWhy, step.workScopeWhy, step.unitFeatureWhy]) {
    if (!why || /keep to|system-resolved/i.test(why)) continue;
    if (!tags.includes(why)) tags.push(why);
  }
  return tags;
}

function conditions(step: V52Step) {
  const pairs: [string, string][] = [
    [step.unitType, step.unitTypeWhy],
    [step.area, step.areaWhy],
    [step.workScope, step.workScopeWhy],
    [step.unitFeature, step.unitFeatureWhy],
  ];
  const rows: { label: string; tip: string }[] = [];
  for (const [name, why] of pairs) {
    if (!name || !why || /keep to|system-resolved/i.test(why)) continue;
    const label = `Required for ${name}`;
    if (rows.some((row) => row.label === label)) continue;
    rows.push({ label, tip: why });
  }
  return rows;
}

function toCard(step: V52Step, role: Role): V26Card {
  const lines = step.description.map((line) => scrub(line, role)).filter(Boolean);
  return {
    id: stepId(step),
    title: step.step,
    kind: step.action ? "works-door" : "guide",
    sources: [],
    sheetPeople: step.people,
    sheetSystemLinks: step.systems.filter((system) => role === "officer" || !INTERNAL.test(system.label)),
    sheetDocs: step.documents.filter((label) => role === "officer" || !INTERNAL.test(label)),
    sheetBecause: because(step),
    sheetConditions: conditions(step),
    sheetBanner: step.bannerHint || step.action,
    sheetBannerTitle: step.action,
    sheetBannerHint: step.bannerHint,
    sheetBannerCta: step.bannerCta,
    sheetSla: step.sla,
    sheetOfficerOnly: /officer only/i.test(step.audience),
    steps: {
      tenant: lines,
      contractor: lines,
      officer: lines,
    },
  };
}

export function v52JourneyPhases(unit: Unit, role: Role): V26PhaseGuide[] {
  return PHASES.map((phase) => {
    const rows = V52_STEPS.filter((step) => step.phase === phase.sheet && visible(step, unit, role));
    const chapters: V26PhaseGuide["chapters"] = [];
    const usedIds = new Set<string>();
    for (const row of rows) {
      const last = chapters[chapters.length - 1];
      if (!last || last.title !== row.stage) {
        const base = `v52-${phase.id}-${slug(row.stage)}`;
        let id = base;
        let n = 2;
        while (usedIds.has(id)) {
          id = `${base}-${n}`;
          n += 1;
        }
        usedIds.add(id);
        chapters.push({ id, title: row.stage, lead: "", cards: [] });
      }
      chapters[chapters.length - 1].cards.push(toCard(row, role));
    }
    return {
      id: phase.id,
      name: phase.name,
      intro: phase.intro,
      chapters,
    };
  }).filter((phase) => phase.chapters.some((chapter) => chapter.cards.length > 0));
}

export function v52JourneyAsks(cardId: string, role: Role, unit: Unit): V26TellLine[] | null {
  const step = V52_STEPS.find((row) => stepId(row) === cardId);
  if (!step || !visible(step, unit, role)) return null;
  const lines = step.description.map((line) => scrub(line, role)).filter(Boolean);
  return lines.map((text) => ({ who: WHO[role], text }));
}
