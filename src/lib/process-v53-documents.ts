import { isOptionOn, type QuizState } from "@/lib/process-planned-works-quiz";
import {
  MINOR_FITOUT_ID,
  NO_RENO_ID,
  v28Answer,
  v28ChoiceValue,
  v28TextValue,
  v28YesNoValue,
} from "@/lib/process-v28-quiz";
import type { Unit } from "@/lib/tenancy-data";
import type { V26ChecklistDoc } from "@/lib/process-v26-works";
import { V53_PACK_NAME } from "@/lib/process-v28-screener";

/**
 * v53 documents, from the IFM document-presence rules in the screener backlog (backlog-v2.csv).
 * `always` rows apply to every submission. `answers` rows are triggered by a questionnaire answer.
 * `maybe` rows depend on a document the screener reads (MOS, RA, heat-load calculation), not on an answer.
 */
export type V53DocGroup = "always" | "answers" | "maybe";

export type V53Doc = {
  name: string;
  group: V53DocGroup;
  /** The answer, or the open condition, that puts this document on the list. */
  because: string;
};

type Use =
  | "retail"
  | "fnb-dry"
  | "fnb-cooking"
  | "office"
  | "lounge"
  | "warehouse"
  | "event"
  | "other"
  | "";

const USE_LABEL: Record<Exclude<Use, "">, string> = {
  retail: "Retail premises",
  "fnb-dry": "F&B premises",
  "fnb-cooking": "F&B with cooking",
  office: "Office premises",
  lounge: "Lounge premises",
  warehouse: "Warehouse or storage",
  event: "Event space",
  other: "Your premises type",
};

const ALWAYS = [
  "Letter of Indemnity (LOI)",
  "Risk Assessment (RA)",
  "Method Statement (MOS)",
  "Work Schedule / Timeline",
  "Work Location Plan",
  "Joint Site Inspection (JSI) Form",
  "Letter of Acceptance",
  "Transportation Route and Floor / Wall / Lift Protection Plan",
];

function useFrom(quiz: QuizState, unit: Unit): Use {
  const value = v28ChoiceValue(quiz, "q1") as Use;
  if (value) return value;
  if (unit.tenancyType === "F&B") return "fnb-cooking";
  if (unit.tenancyType === "Retail" || unit.tenancyType === "Kiosk") return "retail";
  return "";
}

function scopeFrom(quiz: QuizState): string {
  const answer = v28Answer(quiz, "q5");
  if (answer.kind === "choice") return answer.value;
  if (answer.kind === "selected") {
    for (const id of [NO_RENO_ID, "reinstatement", "major-renovation", "additional-works", "retain-reuse", MINOR_FITOUT_ID]) {
      if (answer.slugs.includes(id as never)) return id;
    }
  }
  return "";
}

/**
 * Which results the answers lead to. An extension of time with no scope change only renews dates.
 * Reinstatement and additional works keep the permit layout under their own title.
 */
export type V53Outcome = "none" | "extension" | "reinstatement" | "additional" | "standard";

export function v53Outcome(quiz: QuizState): V53Outcome {
  const scope = scopeFrom(quiz);
  if (scope === NO_RENO_ID) return "none";
  if (v28YesNoValue(quiz, "q-eot") === "yes") return "extension";
  if (scope === "reinstatement") return "reinstatement";
  if (scope === "additional-works") return "additional";
  return "standard";
}

const SCOPE_SHORT: Record<string, string> = {
  [MINOR_FITOUT_ID]: "Minor fit-out",
  "major-renovation": "Major renovation",
  "additional-works": "Additional works",
  "retain-reuse": "Retain and reuse",
  reinstatement: "Reinstatement",
};

const DURATION_SHORT: Record<string, string> = {
  "under-1m": "Under 1 month",
  "1-to-3m": "1–3 months",
  "3-to-6m": "3–6 months",
  "6m-plus": "6 months or more",
};

function shortDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** One line of the answers that shape the results, in questionnaire order. */
export function v53AnswerFacts(quiz: QuizState, unit: Unit): string[] {
  const zone = v28ChoiceValue(quiz, "q-zone");
  const use = useFrom(quiz, unit);
  const start = v28TextValue(quiz, "q-start");
  const end = v28TextValue(quiz, "q-end");
  const dates = start && end ? `${shortDate(start)} – ${shortDate(end)}` : start ? `From ${shortDate(start)}` : "";
  return [
    [v28ChoiceValue(quiz, "q-terminal"), zone === "airside" ? "Airside" : zone === "landside" ? "Landside" : ""]
      .filter(Boolean)
      .join(" "),
    use ? USE_LABEL[use].replace(/ premises$/, "") : "",
    SCOPE_SHORT[scopeFrom(quiz)] ?? "",
    DURATION_SHORT[v28ChoiceValue(quiz, "q6")] ?? "",
    dates,
    v28TextValue(quiz, "q-contractor"),
  ].filter(Boolean);
}

export function v53Documents(quiz: QuizState, unit: Unit): V53Doc[] {
  const use = useFrom(quiz, unit);
  const scope = scopeFrom(quiz);
  if (scope === NO_RENO_ID) return [];
  if (v53Outcome(quiz) === "extension") {
    return [{ name: "Work Schedule / Timeline", group: "answers", because: "Extension of time" }];
  }

  const on = (id: string, option: string) => isOptionOn(v28Answer(quiz, id), option);
  const yes = (id: string) => v28YesNoValue(quiz, id) === "yes";
  const picked = (id: string) => {
    const answer = v28Answer(quiz, id);
    return answer.kind === "selected" ? answer.slugs.length > 0 : answer.kind === "flags" && answer.on.length > 0;
  };

  const reinstatement = scope === "reinstatement";
  const fnb = use === "fnb-dry" || use === "fnb-cooking";
  const retailFnbLounge = use === "retail" || fnb || use === "lounge";
  const useLabel = use ? USE_LABEL[use] : "Your premises type";
  const typeBecause = reinstatement ? "Reinstatement works" : useLabel;

  const docs: V53Doc[] = ALWAYS.map((name) => ({ name, group: "always", because: "Every submission" }));
  const add = (name: string, group: V53DocGroup, because: string) => docs.push({ name, group, because });

  const hoarding =
    reinstatement || retailFnbLounge || use === "event"
      ? "answers"
      : use === "office"
        ? "maybe"
        : null;
  if (hoarding) {
    add(
      "Hoarding Plan (Support and Design Layout)",
      hoarding,
      hoarding === "answers" ? typeBecause : "Offices only if the works need hoarding",
    );
    add(
      "Hoarding Material Proof of Non-Combustibility",
      hoarding,
      hoarding === "answers" ? "A Hoarding Plan is needed" : "Only if a Hoarding Plan is needed",
    );
  }

  if (use !== "warehouse") {
    add("Architectural Layout Plan & Elevation Drawings", "answers", typeBecause);
  }

  const ceilingPlan = !reinstatement && (retailFnbLounge || (use === "office" && yes("q-ceiling-layout")));
  if (ceilingPlan) {
    add(
      "Ceiling Layout Plan (Reflected Ceiling Plan)",
      "answers",
      use === "office" ? "Ceiling layout applies to this office" : useLabel,
    );
    add("Fall Preventive Plan", "answers", "Ceiling works are work at height");
  }

  if (!reinstatement && (retailFnbLounge || use === "event" || on("q7", "signage"))) {
    add(
      "Shopfront Signage Drawings",
      "answers",
      on("q7", "signage") ? "Shopfront signage works" : useLabel,
    );
  }

  if (reinstatement || retailFnbLounge || use === "event") {
    add("Waste Disposal Plan", "answers", typeBecause);
  } else if (use === "office" || use === "warehouse") {
    add("Waste Disposal Plan", "maybe", "Only if you don't use the existing on-site provisions");
  }

  if (yes("q-bim")) {
    add("Building Information Modelling (BIM) Submission", "answers", "Structural walls or M&E outside the unit change");
  } else if (v28YesNoValue(quiz, "q-bim") === null && (on("q7", "structural-elements") || on("q7", "partitions"))) {
    add("Building Information Modelling (BIM) Submission", "maybe", "Only if full-height or structural walls change");
  }

  const atHeight =
    on("q7", "ceiling-works") || picked("q8") || on("q9", "electrical") || ceilingPlan;
  const heightBecause = on("q7", "ceiling-works")
    ? "Ceiling works"
    : picked("q8")
      ? "Above-ceiling, roof or catwalk access"
      : "Electrical works";
  for (const name of ["Permit-to-Work (Work at Height) Form", "Appointment of Authorised Manager & Safety Assessor"]) {
    if (atHeight) add(name, "answers", heightBecause);
    else add(name, "maybe", "Only if your Method Statement includes work at height");
  }

  if (on("q9", "electrical") && !reinstatement) {
    for (const name of ["Single Line Drawing (SLD)", "Power Layout Plan", "Lighting Layout Plan", "Lighting Power Budget (LPB) Form"]) {
      add(name, "answers", "Electrical wiring or equipment");
    }
  }
  if ((use === "retail" || fnb) && !reinstatement && scope !== MINOR_FITOUT_ID) {
    add("Electrical Load Calculation", "answers", useLabel);
  }

  const heatChange = picked("q-heat");
  if (on("q9", "acmv")) add("ACMV Layout Plan (Air-Conditioning Drawings)", "answers", "Air-conditioning works");
  if (on("q9", "acmv") || heatChange) {
    add("Heat Load Calculation with Summary", "answers", heatChange ? "Heat-load changes" : "Air-conditioning works");
    add("Additional Air-Conditioning Submission", "maybe", "Only if the heat-load calculation shows the existing air-con isn't enough");
  }

  const sprinklers = on("q10", "sprinklers") || on("q9", "sprinkler-pipe");
  if (!reinstatement && (retailFnbLounge || sprinklers)) {
    add("Sprinkler / Fire Protection Layout Plan", "answers", sprinklers ? "Sprinkler works" : useLabel);
  } else if (use === "office") {
    add("Sprinkler / Fire Protection Layout Plan", "maybe", "Offices only if sprinklers are affected");
  }

  const detectors = on("q10", "smoke-detectors") || on("q10", "fire-alarm-devices");
  const escCeiling = on("q4", "esc-zone") && yes("q-ceiling-own");
  if ((retailFnbLounge || use === "office") && (detectors || on("q7", "ceiling-works") || escCeiling)) {
    add(
      "Fire Alarm System Layout Plan",
      "answers",
      detectors ? "Smoke detectors or fire alarm devices" : escCeiling ? "New ceiling in an ESC zone" : "Ceiling works",
    );
  }

  if ((use === "retail" || fnb) && !reinstatement && scope !== MINOR_FITOUT_ID) {
    add("Letter of Undertaking (LOU) / Letter of No Objection (LONO)", "answers", `${useLabel} renovation`);
  }

  if (picked("q10") || picked("q13")) {
    add("Acceptance Letter / Notice of Approval (NOA)", "answers", "Fire protection changes");
  }

  const t4Partitions =
    v28ChoiceValue(quiz, "q-terminal") === "T4" && (on("q7", "partitions") || on("q7", "ceiling-works"));
  if (on("q9", "pa") || yes("q-own-pa") || t4Partitions) {
    add(
      "Public Address (PA) System Layout Plan",
      "answers",
      yes("q-own-pa") ? "Your own sound system" : on("q9", "pa") ? "PA system works" : "New partitions or ceiling in T4",
    );
  } else if (picked("q8")) {
    add("Public Address (PA) System Layout Plan", "maybe", "Only if above-ceiling works affect PA speakers");
  }

  if (fnb || use === "lounge" || on("q9", "plumbing")) {
    add("Plumbing & Sanitary (P&S) Layout Plan", "answers", on("q9", "plumbing") ? "Plumbing works" : useLabel);
  } else if (use === "retail" || use === "office" || use === "warehouse") {
    add("Plumbing & Sanitary (P&S) Layout Plan", "maybe", "Only if the unit has plumbing provisions");
  }

  if (!reinstatement && (fnb || use === "lounge" || on("q17", "waterproofing"))) {
    add("Waterproofing Layout Plan", "answers", on("q17", "waterproofing") ? "Waterproofing works" : useLabel);
  } else if (use === "retail") {
    add("Waterproofing Layout Plan", "maybe", "Retail only if there is a wet area");
  }

  if (fnb) add("Kitchen Waste Pipe Plan", "answers", useLabel);
  else if (use === "lounge") add("Kitchen Waste Pipe Plan", "maybe", "Lounges only if there is a kitchen");

  if (fnb || use === "lounge") {
    add("Portable Grease Trap Plan", "answers", useLabel);
    add("Pest Control Measures", "answers", useLabel);
  }

  if (use === "fnb-cooking") {
    add(
      "Kitchen Ventilation System Drawings & Kitchen Hood Airflow Calculation",
      "maybe",
      "Only if the kitchen has an exhaust hood or fresh-air system",
    );
  }
  if (yes("q-town-gas")) add("Town Gas System & Gas Detection Plan", "answers", "Town Gas");
  if (use === "fnb-cooking" || on("q17", "kitchen-suppression") || on("q15", "cooking")) {
    add("Kitchen Fire Suppression System (KFSS) Drawings", "answers", "Open-flame cooking or deep frying");
  }

  if (on("q14", "hot-works")) add("Fire Patroller Certificate", "answers", "Hot works");

  return docs;
}

const RENOVATION = "Renovation (Terminal) Permit";
const MEP = "MEP Changes Permit";
const CEILING = "Ceiling Permit";

/**
 * The permit each answer-triggered document sits under, first listed permit that is on the project.
 * Unconfirmed: Mistral's rules tie documents to answers, not permits, so this pairs a document with the
 * permit that the same answer turns on.
 */
const DOC_PERMITS: Record<string, string[]> = {
  "Hoarding Plan (Support and Design Layout)": [RENOVATION],
  "Hoarding Material Proof of Non-Combustibility": [RENOVATION],
  "Architectural Layout Plan & Elevation Drawings": [RENOVATION],
  "Shopfront Signage Drawings": [RENOVATION],
  "Waste Disposal Plan": [RENOVATION],
  "Letter of Undertaking (LOU) / Letter of No Objection (LONO)": [RENOVATION],
  "Waterproofing Layout Plan": [RENOVATION],
  "Portable Grease Trap Plan": [RENOVATION],
  "Pest Control Measures": [RENOVATION],
  "Ceiling Layout Plan (Reflected Ceiling Plan)": [CEILING, RENOVATION],
  "Fall Preventive Plan": [CEILING, RENOVATION],
  "Permit-to-Work (Work at Height) Form": [CEILING, MEP, RENOVATION],
  "Appointment of Authorised Manager & Safety Assessor": [CEILING, MEP, RENOVATION],
  "Building Information Modelling (BIM) Submission": ["BIM Model Submission", RENOVATION],
  "Single Line Drawing (SLD)": [MEP],
  "Power Layout Plan": [MEP],
  "Lighting Layout Plan": [MEP],
  "Lighting Power Budget (LPB) Form": [MEP],
  "Electrical Load Calculation": [MEP, RENOVATION],
  "ACMV Layout Plan (Air-Conditioning Drawings)": [MEP],
  "Heat Load Calculation with Summary": [MEP, RENOVATION],
  "Additional Air-Conditioning Submission": [MEP, RENOVATION],
  "Sprinkler / Fire Protection Layout Plan": [MEP, RENOVATION],
  "Fire Alarm System Layout Plan": [MEP, RENOVATION],
  "Public Address (PA) System Layout Plan": [MEP, RENOVATION],
  "Plumbing & Sanitary (P&S) Layout Plan": [MEP, RENOVATION],
  "Kitchen Waste Pipe Plan": [MEP, RENOVATION],
  "Kitchen Ventilation System Drawings & Kitchen Hood Airflow Calculation": [MEP, RENOVATION],
  "Town Gas System & Gas Detection Plan": [MEP, RENOVATION],
  "Kitchen Fire Suppression System (KFSS) Drawings": [MEP, RENOVATION],
  "Acceptance Letter / Notice of Approval (NOA)": ["Architectural Changes & Authority Approvals", MEP, RENOVATION],
  "Fire Patroller Certificate": ["Hotwork Permit", RENOVATION],
};

/** The permit a document is listed under, or null when every permit needs it. */
export function v53DocPermit(doc: V53Doc, permits: string[]): string | null {
  if (doc.group === "always") return null;
  return (DOC_PERMITS[doc.name] ?? []).find((permit) => permits.includes(permit)) ?? permits[0] ?? null;
}

/** The same list in the shape the screening upload page reads. "May be needed" rows upload as optional. */
export function v53ChecklistDocs(quiz: QuizState, unit: Unit): V26ChecklistDoc[] {
  return v53Documents(quiz, unit).map((doc) => ({
    permitName: V53_PACK_NAME,
    doc: {
      name: doc.name,
      need: doc.group === "maybe" ? "rr-if-applies" : "required",
      supplier: "contractor",
      sources: ["backlog-v2"],
    },
    need: doc.group === "maybe" ? "If applicable" : "Required",
    who: doc.group === "always" ? "Every submission" : doc.group === "maybe" ? doc.because : `Because: ${doc.because}`,
  }));
}

/**
 * v55 leaves "If applicable" documents off the submission list while document-to-permit mapping is still open.
 * Required documents stay. v53 and v54 keep the maybe rows.
 */
export function v55Documents(quiz: QuizState, unit: Unit): V53Doc[] {
  return v53Documents(quiz, unit).filter((doc) => doc.group !== "maybe");
}

export function v55ChecklistDocs(quiz: QuizState, unit: Unit): V26ChecklistDoc[] {
  return v53ChecklistDocs(quiz, unit).filter((row) => row.need !== "If applicable");
}

export function v53DocumentCounts(docs: V53Doc[]) {
  const needed = docs.filter((doc) => doc.group !== "maybe").length;
  return { needed, maybe: docs.length - needed };
}
