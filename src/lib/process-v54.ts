import {
  docAttachKey,
  readV28Attachments,
  readV28Screen,
  V53_PACK_NAME,
  type V28Attachment,
  type V28ScreenState,
} from "@/lib/process-v28-screener";
import { v53DocPermit, type V53Doc } from "@/lib/process-v53-documents";
import type { V53Check } from "@/lib/process-v53-checks";
import type { Role } from "@/lib/app-state";

export const V54_SHARED_PERMIT = "Every permit";

export type V54DocGroup = {
  permit: string;
  docs: V53Doc[];
  shared: V53Doc[];
};

export type V54ScreenStatus = "none" | "draft" | "issues" | "pass";

function skipKey(unitId: string, workId: string) {
  return `tempo:v54:skip:${unitId}:${workId}`;
}

export function readV54Skipped(unitId: string, workId: string): string[] {
  try {
    const raw = window.localStorage.getItem(skipKey(unitId, workId));
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function writeV54Skipped(unitId: string, workId: string, names: string[]) {
  window.localStorage.setItem(skipKey(unitId, workId), JSON.stringify([...new Set(names)]));
  window.dispatchEvent(new CustomEvent("tempo:v28:screen"));
}

export function v54FileName(docName: string) {
  return `${docName.replace(/[^A-Za-z0-9]+/g, "_").replace(/_+$/g, "")}.pdf`;
}

export function v54Attachment(attachments: Record<string, V28Attachment>, docName: string) {
  const current = attachments[docAttachKey(V53_PACK_NAME, docName)];
  if (current) return current;
  const suffix = `::${docName}`;
  const legacy = Object.entries(attachments).find(([key]) => key.endsWith(suffix));
  return legacy?.[1] ?? null;
}

const CHECK_BECAUSE: Record<string, string> = {
  "confirm-fire-safety-submission-route": "fire safety changes",
  "qualified-person-letter-of-undertaking": "takeover of an existing premises",
  "fssd-notice-of-approval": "fire protection changes",
  "temporary-power-request": "no permanent electricity meter yet",
  "fire-safety-certification-submission": "fire safety changes",
  "waterproofing-and-ponding-test": "waterproofing",
  "ceiling-inspection-sign-off": "ceiling works",
  "kitchen-fire-suppression-test": "kitchen cooking",
  "gas-leak-test": "LPG",
  "total-gas-flooding-system-test": "a server or computer room",
  "stc-disconnection": "data cabling",
};

const CHECK_SHORT: Record<string, string> = {
  "confirm-fire-safety-submission-route": "fire safety",
  "qualified-person-letter-of-undertaking": "QP letter",
  "fssd-notice-of-approval": "fire safety approval",
  "temporary-power-request": "temporary power",
  "fire-safety-certification-submission": "fire safety certificate",
  "waterproofing-and-ponding-test": "waterproofing",
  "ceiling-inspection-sign-off": "ceiling inspection",
  "kitchen-fire-suppression-test": "kitchen suppression",
  "gas-leak-test": "gas leak test",
  "total-gas-flooding-system-test": "gas flooding test",
  "stc-disconnection": "cabling disconnection",
};

export function v54CheckBecause(check: V53Check) {
  if (check.ifApplies) return check.ifApplies.replace(/^If\s+/i, "");
  return CHECK_BECAUSE[check.id] ?? "your answers";
}

export function v54Involves(people: string, role: Role) {
  return people
    .split(",")
    .map((person) => person.trim())
    .filter(Boolean)
    .map((person) => {
      if (person === "Contractor" && role === "contractor") return "you";
      if (person === "Tenant" && role === "tenant") return "you";
      if (person === "Qualified Person" || person === "QP") return "your QP";
      if (person.startsWith("Qualified Person")) return person.replace("Qualified Person", "your QP");
      return person;
    })
    .join(", ");
}

export function v54ApprovalsNote(checks: V53Check[]) {
  const labels = checks.map((check) => CHECK_SHORT[check.id] ?? check.title);
  if (labels.length === 0) return "Nothing to arrange";
  const first = labels[0].charAt(0).toUpperCase() + labels[0].slice(1);
  if (labels.length === 1) return first;
  if (labels.length === 2) return `${first} and ${labels[1]}`;
  return `${first}, ${labels[1]} and more`;
}

export function v54Groups(permits: string[], docs: V53Doc[]): V54DocGroup[] {
  const shared = docs.filter((doc) => doc.group === "always");
  return permits.map((permit) => ({
    permit,
    docs: docs.filter((doc) => doc.group !== "always" && v53DocPermit(doc, permits) === permit),
    shared,
  }));
}

export function v54UploadedCount(
  docs: V53Doc[],
  attachments: Record<string, V28Attachment>,
  skipped: string[],
) {
  return docs.filter((doc) => v54Attachment(attachments, doc.name) && !skipped.includes(doc.name)).length;
}

export function v54Status(
  docs: V53Doc[],
  attachments: Record<string, V28Attachment>,
  skipped: string[],
  screen: V28ScreenState,
): V54ScreenStatus {
  if (screen.result === "pass") {
    const incomplete = docs.some((doc) => skipped.includes(doc.name) || !v54Attachment(attachments, doc.name));
    return incomplete ? "issues" : "pass";
  }
  if (screen.result === "issues" || screen.result === "error") return "issues";
  const uploaded = v54UploadedCount(docs, attachments, skipped);
  if (uploaded + skipped.length > 0) return "draft";
  return "none";
}

export function v54IssueDocs(
  docs: V53Doc[],
  attachments: Record<string, V28Attachment>,
  skipped: string[],
) {
  return docs.filter((doc) => {
    const file = v54Attachment(attachments, doc.name);
    return skipped.includes(doc.name) || Boolean(file?.issue) || !file;
  });
}

export function v54CheckPhase(check: V53Check): "before" | "during" | "opening" {
  if (check.type === "site" || check.id.includes("fire-safety-certification")) return "opening";
  if (check.type === "system") return "during";
  return "before";
}

export const V54_CHECK_PHASES: { id: "before" | "during" | "opening"; title: string }[] = [
  { id: "before", title: "Before works start" },
  { id: "during", title: "During works" },
  { id: "opening", title: "Before your unit opens" },
];

export function v54HotworkPermit(permit: string) {
  return /hot\s*work/i.test(permit);
}

export function v54ScreenSnapshot(unitId: string, workId: string) {
  return {
    attachments: readV28Attachments(unitId, workId),
    screen: readV28Screen(unitId, workId),
    skipped: readV54Skipped(unitId, workId),
  };
}

export function v54ResultsCopy({
  status,
  permitCount,
  docCount,
  uploaded,
  skipped,
  issueCount,
  canWrite,
}: {
  status: V54ScreenStatus;
  permitCount: number;
  docCount: number;
  uploaded: number;
  skipped: number;
  issueCount: number;
  canWrite: boolean;
}) {
  const left = Math.max(docCount - uploaded - skipped, 0);
  if (status === "pass") {
    return {
      lead: "Your documents passed screening. Next, apply in OneCalendar.",
      screenNote: "Passed, screened just now",
      applyNote: "Ready to take your files across",
      tileNote: `${docCount} documents · passed screening`,
      tileTone: "pass" as const,
      footerTitle: "Your documents passed screening.",
      footerNote: "Take them to OneCalendar next.",
      footerAction: "Apply in OneCalendar",
    };
  }
  if (status === "issues") {
    return {
      lead: `${issueCount === 1 ? "1 document needs" : `${issueCount} documents need`} fixing before you can apply.`,
      screenNote: `${issueCount} to fix`,
      applyNote: "After your documents pass",
      tileNote: `${Math.max(docCount - issueCount, 0)} passed · ${issueCount} to fix`,
      tileTone: "issues" as const,
      footerTitle: `${issueCount} to fix.`,
      footerNote: "Upload the fixed files, then screen again.",
      footerAction: "Fix Documents",
    };
  }
  if (status === "draft") {
    return {
      lead: "You’ve started uploading. Finish, then screen your documents.",
      screenNote: `${uploaded} of ${docCount} uploaded`,
      applyNote: "After your documents pass",
      tileNote: `${uploaded} of ${docCount} uploaded`,
      tileTone: "plain" as const,
      footerTitle: "Pick up where you left off",
      footerNote: `${uploaded} of ${docCount} uploaded${skipped ? ` · ${skipped} skipped` : ""} · ${left} to go. Your files are saved.`,
      footerAction: "Continue Screening",
    };
  }
  return {
    lead: `You need ${permitCount === 1 ? "1 sub-permit" : `${permitCount} sub-permits`} for these works. Get their documents screened, then apply in OneCalendar.`,
    screenNote: "Upload, we check, you fix",
    applyNote: "After your documents pass",
    tileNote: `${docCount} documents · not screened yet`,
    tileTone: "plain" as const,
    footerTitle: "Ready to check your files?",
    footerNote: "Screening checks every permit’s documents. It doesn’t submit anything. You apply in OneCalendar.",
    footerAction: canWrite ? "Start Screening" : "View Screening",
  };
}
