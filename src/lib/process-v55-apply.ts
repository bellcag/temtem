import type { QuizState } from "@/lib/process-planned-works-quiz";
import type { Unit } from "@/lib/tenancy-data";
import type { V26ChecklistDoc } from "@/lib/process-v26-works";
import { docAttachKey, V53_PACK_NAME, type V28Attachment } from "@/lib/process-v28-screener";
import { v55Documents } from "@/lib/process-v53-documents";
import { v53ObligationTopics, type V53Obligation } from "@/lib/process-v53-obligations";

export type V55ApplyFile = { name: string; fileName: string; shared: boolean };
/** `permit` is null for the Tenancy Work Permit project’s own Basic Details. */
export type V55ApplyGroup = { permit: string | null; files: V55ApplyFile[] };

/** The ZIP folder for files uploaded on the project’s Basic Details. */
export const V55_PROJECT_FOLDER = "Tenancy Work Permit";

const LOI = "Letter of Indemnity (LOI)";
const RA = "Risk Assessment (RA)";
const MOS = "Method Statement (MOS)";

/** Uploaded on the Tenancy Work Permit project’s Basic Details, from the OneCalendar screens on the questionnaire results board. */
const BASIC_DETAILS = new Set([
  LOI,
  "Architectural Layout Plan & Elevation Drawings",
  MOS,
  RA,
  "Work Schedule / Timeline",
  "ACMV Layout Plan (Air-Conditioning Drawings)",
  "Sprinkler / Fire Protection Layout Plan",
  "Kitchen Ventilation System Drawings & Kitchen Hood Airflow Calculation",
  "Single Line Drawing (SLD)",
  "Power Layout Plan",
  "Lighting Layout Plan",
  "Lighting Power Budget (LPB) Form",
  "Electrical Load Calculation",
  "Fire Alarm System Layout Plan",
  "Heat Load Calculation with Summary",
  "Additional Air-Conditioning Submission",
  "Building Information Modelling (BIM) Submission",
  "Letter of Undertaking (LOU) / Letter of No Objection (LONO)",
  "Hoarding Plan (Support and Design Layout)",
  "Hoarding Material Proof of Non-Combustibility",
]);

const HEIGHT = [
  "Fall Preventive Plan",
  "Permit-to-Work (Work at Height) Form",
  "Appointment of Authorised Manager & Safety Assessor",
];

/** Each permit’s own Supporting Document list on the same screens. */
const PERMIT_DOCS: { permit: RegExp; docs: string[] }[] = [
  { permit: /^Renovation \(Terminal\) Permit$/, docs: [...HEIGHT, "Work Schedule / Timeline", "Architectural Layout Plan & Elevation Drawings"] },
  { permit: /^Renovation \(Terminal – Additional\) Permit$/, docs: [...HEIGHT, "Work Schedule / Timeline", "Architectural Layout Plan & Elevation Drawings"] },
  { permit: /^Ceiling Permit$/, docs: [...HEIGHT, "Work Schedule / Timeline", "Architectural Layout Plan & Elevation Drawings"] },
  { permit: /^Fire Alarm Isolation/, docs: ["Joint Site Inspection (JSI) Form"] },
  { permit: /^Hotwork Permit$/, docs: ["Fire Patroller Certificate"] },
];

/** Kept shared on every permit for now, even where OneCalendar asks for them again. */
const SHARED = new Set([LOI, RA, MOS]);

/**
 * Where each screened file is uploaded in OneCalendar: the project’s Basic Details first, then each permit.
 * A document no OneCalendar list names goes under the first permit, or under Basic Details when there is no permit.
 */
export function v55ApplyGroups(
  permits: string[],
  quiz: QuizState,
  unit: Unit,
  attachments: Record<string, V28Attachment>,
): V55ApplyGroup[] {
  const files = v55Documents(quiz, unit).flatMap((doc) => {
    const file = attachments[docAttachKey(V53_PACK_NAME, doc.name)];
    return file ? [{ name: doc.name, fileName: file.fileName }] : [];
  });
  const placed = new Set<string>();
  const basic = files.filter((file) => BASIC_DETAILS.has(file.name));
  basic.forEach((file) => placed.add(file.name));
  const groups: V55ApplyGroup[] = [
    { permit: null, files: basic.map((file) => ({ ...file, shared: SHARED.has(file.name) })) },
    ...permits.map((permit) => {
      const own = PERMIT_DOCS.find((row) => row.permit.test(permit))?.docs ?? [];
      const list = files.filter((file) => SHARED.has(file.name) || own.includes(file.name));
      list.forEach((file) => placed.add(file.name));
      return { permit, files: list.map((file) => ({ ...file, shared: SHARED.has(file.name) })) };
    }),
  ];
  const rest = files.filter((file) => !placed.has(file.name)).map((file) => ({ ...file, shared: false }));
  (groups[1] ?? groups[0]).files.push(...rest);
  return groups.filter((group) => group.files.length > 0);
}

/** v55: guidelines in every listed section, the same total the Guidelines panel shows. */
export function v55GuidelineTotal(rows: V53Obligation[] | null, quiz: QuizState, unit: Unit, permits: string[]) {
  if (!rows) return null;
  const groups = v53ObligationTopics(quiz, unit, permits);
  const ids = new Set([...groups.answers, ...groups.every, ...groups.other].map((topic) => topic.id));
  return rows.filter((row) => ids.has(row.topic)).length;
}

/** The results page section a "While you wait" tile opens. */
export const V55_SECTION_ID = { approvals: "v55-approvals", guidelines: "v55-guidelines" } as const;
export type V55Section = keyof typeof V55_SECTION_ID;

export function isV55Section(value: string | null): value is V55Section {
  return value === "approvals" || value === "guidelines";
}

const removedKey = (unitId: string, workId: string) => `tempo:v55:sample-removed:${unitId}:${workId}`;

function readRemoved(unitId: string, workId: string): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(removedKey(unitId, workId)) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((name): name is string => typeof name === "string") : [];
  } catch {
    return [];
  }
}

const isPassedSample = (workId: string) => workId.startsWith("v31-status-download-");

/**
 * Demo only. The passed sample was saved before v53 added more required documents, so it is missing most of them.
 * v55 fills the rest in when it reads the files. Nothing is saved, so older versions keep their own sample.
 */
export function v55SampleFiles(
  unitId: string,
  workId: string,
  saved: Record<string, V28Attachment>,
  docs: V26ChecklistDoc[],
  hasFile: (row: V26ChecklistDoc) => boolean,
) {
  if (!isPassedSample(workId)) return saved;
  const removed = readRemoved(unitId, workId);
  const next = { ...saved };
  for (const row of docs) {
    if (row.need !== "Required" || hasFile(row) || removed.includes(row.doc.name)) continue;
    next[docAttachKey(row.permitName, row.doc.name)] = {
      fileName: `${row.doc.name.replace(/\s*\/\s*/g, " - ")}.pdf`,
      attachedAt: "2026-09-05T10:00:00.000Z",
    };
  }
  return next;
}

/** Demo only. Keeps a sample file removed once someone deletes it. */
export function markV55SampleRemoved(unitId: string, workId: string, name: string) {
  if (!isPassedSample(workId)) return;
  window.localStorage.setItem(
    removedKey(unitId, workId),
    JSON.stringify([...new Set([...readRemoved(unitId, workId), name])]),
  );
}
