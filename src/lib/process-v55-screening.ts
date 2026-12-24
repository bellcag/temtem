import { docAttachKey, V53_PACK_NAME, type V28Attachment } from "@/lib/process-v28-screener";
import type { V26ChecklistDoc } from "@/lib/process-v26-works";

const LOI = "Letter of Indemnity (LOI)";
const RA = "Risk Assessment (RA)";
const MOS = "Method Statement (MOS)";

/** Names the sample projects saved these files under before v53 renamed the documents. */
const OLD_NAMES: Record<string, string[]> = {
  [LOI]: ["Letter of Indemnity", "Letter Of Indemnity"],
  [RA]: ["Risk Assessment"],
  [MOS]: ["Method of Statement"],
};

/** Files for this document saved under a permit or an older name, as [permit, name] pairs. */
export function v55OldFiles(attachments: Record<string, V28Attachment>, docName: string): [string, string][] {
  const names = [docName, ...(OLD_NAMES[docName] ?? [])];
  return Object.keys(attachments)
    .map((key): [string, string] => [key.slice(0, key.indexOf("::")), key.slice(key.indexOf("::") + 2)])
    .filter(([permit, name]) => permit !== V53_PACK_NAME && names.includes(name));
}

/** v55 reads every file under the project. A file saved the older way still counts as that document. */
export function v55Attachments(attachments: Record<string, V28Attachment>, docs: V26ChecklistDoc[]) {
  const next = { ...attachments };
  for (const row of docs) {
    const key = docAttachKey(row.permitName, row.doc.name);
    if (next[key]) continue;
    const old = v55OldFiles(attachments, row.doc.name).map(([permit, name]) => attachments[docAttachKey(permit, name)]);
    const file = old.find((item) => item.issue) ?? old[0];
    if (file) next[key] = file;
  }
  return next;
}

/** Issues that hold more than one finding, split into the bullets the CheckBanner component shows. */
const ISSUE_POINTS: Record<string, string[]> = {
  "Fire watch during hot works, and 60 minutes after, is missing.": [
    "Fire watch during hot works is missing.",
    "Fire watch for 60 minutes after hot works is missing.",
  ],
};

export function v55IssuePoints(issue: string) {
  return ISSUE_POINTS[issue] ?? [issue];
}

type V55CrossDocument = { summary: string; fixes: { doc: string; fix: string }[] };

/**
 * What does not line up between two files, rewritten as one fix per document.
 * The screener's own `cross-document` text for this sample:
 * "The risk assessment doesn't fully cover all the specific fire sprinkler installation activities detailed in the
 * method statement, such as pipe hanger spacing and sprinkler head installation. Additionally, the method statement is
 * missing timeline information needed to verify that the risk assessment activities align with the project schedule.
 * Both documents need to be updated to ensure complete coverage and alignment between the planned work and the safety
 * assessments."
 */
const CROSS_DOCUMENT: Record<string, V55CrossDocument> = {
  "v31-status-issues-u-301": {
    summary: "Your Risk Assessment and Method Statement don't match yet:",
    fixes: [
      {
        doc: RA,
        fix: "Add the risks for the fire sprinkler work, such as pipe hanger spacing and sprinkler head installation.",
      },
      { doc: MOS, fix: "Add a timeline, so the risks can be checked against the project schedule." },
    ],
  },
};

/** Lists the files still to fix. Null once each one is replaced, or when either file is not uploaded. */
export function v55CrossDocument(workId: string, attachments: Record<string, V28Attachment>) {
  const found = CROSS_DOCUMENT[workId];
  if (!found) return null;
  const files = found.fixes.map(({ doc }) => attachments[docAttachKey(V53_PACK_NAME, doc)]);
  if (files.some((file) => !file)) return null;
  const fixes = found.fixes.filter((_, index) => files[index].issue);
  return fixes.length > 0 ? { ...found, fixes } : null;
}

const isAttached = (row: V26ChecklistDoc, attachments: Record<string, V28Attachment>) =>
  Boolean(attachments[docAttachKey(row.permitName, row.doc.name)]);

/** A "May be needed" document with no file is not an issue. A required one is. */
export function v55IsMissing(row: V26ChecklistDoc, attachments: Record<string, V28Attachment>) {
  return row.need === "Required" && !isAttached(row, attachments);
}

/** v55 passes only when every required document is in and nothing is flagged. */
export function v55ScreenResult(saved: Record<string, V28Attachment>, docs: V26ChecklistDoc[]): "pass" | "issues" | "error" {
  const attachments = v55Attachments(saved, docs);
  if (!docs.some((row) => isAttached(row, attachments))) return "error";
  const issue = docs.some(
    (row) => v55IsMissing(row, attachments) || attachments[docAttachKey(row.permitName, row.doc.name)]?.issue,
  );
  return issue ? "issues" : "pass";
}

/** What the results page asks for. Tenants and officers cannot upload, so they are told who does. */
export function v55MissingCopy(canAttach: boolean) {
  return canAttach
    ? { point: "You haven't uploaded this document yet.", before: "Upload it below, then select" }
    : { point: "This document hasn't been uploaded yet.", before: "The contractor needs to upload it, then select" };
}

export function v55FlaggedCopy(canAttach: boolean) {
  return canAttach
    ? "Upload a corrected file below, then select"
    : "The contractor needs to upload a corrected file, then select";
}

export const V55_UPLOAD_LIMIT = 25 * 1024 * 1024;

export type V55UploadError = { message: string; again: "choose" | "retry" };

const SAME_TYPE: Record<string, string> = { JPEG: "JPG", DOC: "DOCX", XLS: "XLSX" };

function orList(items: string[]) {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`;
}

/** Problems with the file itself. Sending the same file again cannot fix these. */
export function v55FileError(file: { name: string; size: number }, formats: string): V55UploadError | null {
  const allowed: string[] = formats.toUpperCase().match(/[A-Z0-9]+/g) ?? [];
  const typed = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".") + 1).toUpperCase() : "";
  if (allowed.length > 0 && !allowed.includes(typed) && !allowed.includes(SAME_TYPE[typed] ?? "")) {
    return { message: `This file type isn't supported. Upload a ${orList(allowed)}.`, again: "choose" };
  }
  if (file.size > V55_UPLOAD_LIMIT) {
    return { message: "This file is over 25 MB. Choose a smaller file.", again: "choose" };
  }
  return null;
}

export const V55_SAVE_ERROR: V55UploadError = { message: "We couldn't save this file. Try again.", again: "retry" };
