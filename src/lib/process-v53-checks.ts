import { isOptionOn, type QuizState } from "@/lib/process-planned-works-quiz";
import { v28Answer, v28ChoiceValue, v28YesNoValue } from "@/lib/process-v28-quiz";
import { v53Outcome } from "@/lib/process-v53-documents";
import type { Role } from "@/lib/app-state";
import type { Unit } from "@/lib/tenancy-data";

/**
 * Checks the contractor gets done before the unit opens.
 * Source: Latest Blueprint, "Questionnaire-gated (Backup)" sheet, every row that is not a permit.
 */
export type V53CheckType = "info" | "site" | "documents" | "system";

export const V53_CHECK_TYPES: { id: V53CheckType; title: string; note: string }[] = [
  { id: "info", title: "Information to confirm", note: "Settle these before the permit pack is prepared." },
  { id: "documents", title: "Documents to submit", note: "Sent outside screening, to CAG or SCDF." },
  { id: "system", title: "Requests in OneCalendar", note: "Raised by your contractor in OneCalendar." },
  { id: "site", title: "Site tests and inspections", note: "Witnessed or verified on site before opening." },
];

export type V53Check = {
  id: string;
  title: string;
  type: V53CheckType;
  points: string[];
  people: string;
  documents: string | null;
  /** Shown when no answer decides the check, for example a unit feature the questionnaire does not ask. */
  ifApplies: string | null;
};

type CheckSource = Omit<V53Check, "ifApplies"> & {
  when: (ctx: CheckContext) => boolean | "unknown";
  ifApplies?: string;
  officerOnly?: boolean;
};

type CheckContext = {
  on: (id: string, option: string) => boolean;
  fnbCooking: boolean;
  /** Any fire protection, means-of-escape or fire-rated barrier change, or a change of use. */
  fireSafetyChange: boolean;
  terminal: string;
  reinstatement: boolean;
};

const CHECKS: CheckSource[] = [
  {
    id: "confirm-fire-safety-submission-route",
    title: "Confirm Fire Safety Submission Route",
    type: "info",
    officerOnly: true,
    points: [
      "Your Qualified Person (QP) confirms in writing whether the works need a Fire Safety Certificate (FSC) from SCDF's Fire Safety and Shelter Department (FSSD), or only a Minor Addition & Alteration (MAA) submission.",
      "New unit fit-outs, changes to approved fire safety systems, and phased occupation can each take a different route.",
      "Confirm before the contractor prepares the permit pack.",
    ],
    people: "Project Officer, Qualified Person",
    documents: "Fire Safety Certificate; Fire Safety Requirements; CAG Fire Safety Manual",
    when: ({ fireSafetyChange }) => fireSafetyChange,
  },
  {
    id: "qualified-person-letter-of-undertaking",
    title: "Qualified Person Endorsed Letter of Undertaking",
    type: "documents",
    points: [
      "When you take over items from the exiting tenant (most commonly the hoarding), your contractor emails a Qualified Person endorsed Letter of Undertaking to your Project Officer.",
      "If you take over existing hoarding, you are responsible for re-assessing its structural integrity.",
    ],
    people: "Tenant, Project Officer, Contractor, Qualified Person",
    documents: "Letter of Undertaking (LOU) Template",
    when: ({ on }) => on("q2", "takeover"),
  },
  {
    id: "fssd-notice-of-approval",
    title: "FSSD Notice of Approval Submission",
    type: "system",
    points: [
      "Your contractor submits the Fire Safety and Shelter Department (FSSD) Notice of Approval (NOA) via OneCalendar.",
      "The NOA may be needed before renovation works begin, and as-built drawings are required to apply for the Fire Safety Certificate.",
      "It goes in again with the opening submission, with the as-built drawings and the Certificate of Fitness.",
      "Confirm timing with your Project Officer and AES.",
    ],
    people: "Contractor, Tenant, SCDF (FSSD)",
    documents: "Fire Safety Certificate",
    when: ({ fnbCooking, on }) =>
      fnbCooking ||
      on("q9", "sprinkler-pipe") ||
      ["smoke-detectors", "sprinklers", "fire-alarm-devices", "hose-reels"].some((option) => on("q10", option)),
  },
  {
    id: "temporary-power-request",
    title: "Temporary Power Request",
    type: "system",
    points: [
      "If your unit does not yet have a permanent meter, your contractor requests temporary power in OneCalendar and IFM activates the temporary supply on site.",
    ],
    people: "Contractor, IFM",
    documents: null,
    when: () => "unknown",
    ifApplies: "If your unit has no permanent meter yet",
  },
  {
    id: "fire-safety-certification-submission",
    title: "Fire Safety Certificate / MAA / Temporary Fire Permit Submission",
    type: "documents",
    points: [
      "You submit the Fire Safety Certificate (FSC), Minor Addition & Alteration (MAA) or Temporary Fire Permit, whichever route your QP confirmed, issued by SCDF's Fire Safety and Shelter Department.",
      "The premises may not be occupied until AES has the FSC (renovation works) or Letter of Acknowledgement (minor A&A works).",
      "AES then reviews the certificate as part of your pre-opening checks.",
    ],
    people: "Tenant, Qualified Person, SCDF (FSSD), AES",
    documents: "Fire Safety Certificate",
    when: ({ fireSafetyChange }) => fireSafetyChange,
  },
  {
    id: "waterproofing-and-ponding-test",
    title: "Waterproofing Checks & Water Ponding Test",
    type: "site",
    points: [
      "If your works include a wet area such as a kitchen or toilet, the waterproofing layer must be defect-free.",
      "IFM conducts waterproofing checks with your contractor and witnesses the water ponding test.",
      "The waterproofing system must be CAG-approved with a 5- or 10-year warranty, matching your lease.",
      "The ponding test runs at least 48 hours, with the report submitted to CAG. Floor finishes go in only after IFM is satisfied.",
    ],
    people: "Tenant, Contractor, IFM, BMC",
    documents: "Renovation Requirements",
    when: ({ on }) => on("q17", "waterproofing"),
  },
  {
    id: "ceiling-inspection-sign-off",
    title: "Ceiling Inspection Sign-Off",
    type: "site",
    points: [
      "IFM verifies the ceiling inspection with your contractor and AES verifies it in the fire-safety tests, using the signed Pre-Ceiling Opening Inspection Form.",
    ],
    people: "Contractor, IFM, AES",
    documents: "Structured Ceiling Permit (T3)",
    when: ({ on }) => on("q7", "ceiling-works") || on("q8", "above-ceiling"),
  },
  {
    id: "kitchen-fire-suppression-test",
    title: "Kitchen Fire Suppression System Test",
    type: "site",
    points: [
      "AES verifies completion of the kitchen fire suppression system test.",
      "The system, required over all cooking ranges where open flames or deep-frying are used, must be CAG AES-approved and linked to the building's fire alarm system.",
      "Your QP/PE(M) must include it in the FSSD submission drawings.",
    ],
    people: "AES, Qualified Person / PE",
    documents: "Kitchen Fire Suppression System Report",
    when: ({ fnbCooking, on }) => fnbCooking || on("q17", "kitchen-suppression"),
  },
  {
    id: "gas-leak-test",
    title: "Gas Leak Test",
    type: "site",
    points: [
      "AES verifies completion of the gas leak test.",
      "Gas installation and alteration works require City Energy or a Licensed Gas Service Worker, with City Energy's written approval before touching existing gas pipes.",
      "Connection works affecting the live gas supply happen only between 0001–0500 hrs.",
    ],
    people: "AES, Term contractor, IFM, City Energy",
    documents: "Gas Licence",
    when: ({ fnbCooking, on }) => fnbCooking && on("q15", "lpg"),
  },
  {
    id: "total-gas-flooding-system-test",
    title: "Total Gas Flooding System Test",
    type: "site",
    points: [
      "AES verifies completion of the Total Gas Flooding System (TGFS) test in OneCalendar for units with server or computer rooms.",
    ],
    people: "AES",
    documents: null,
    when: () => "unknown",
    ifApplies: "If your unit has a server or computer room",
  },
  {
    id: "stc-disconnection",
    title: "Structured Cabling Disconnection (Terminal 3)",
    type: "site",
    points: [
      "Once IFM verifies the rectifications, IFM signs the takeover form with you.",
      "Your Project Officer receives a copy of the signed form and triggers the security deposit release.",
    ],
    people: "Tenant, Project Officer, IFM, STC maintenance contractor",
    documents: "Structured Cabling (STC) Work Request Form",
    when: ({ on, terminal, reinstatement }) => reinstatement && terminal === "T3" && on("q9", "data-cabling"),
  },
];

export function v53Checks(quiz: QuizState, unit: Unit, role: Role, allowNone = false): V53Check[] {
  if (!allowNone && v53Outcome(quiz) === "none") return [];
  const picked = (id: string) => {
    const answer = v28Answer(quiz, id);
    return answer.kind === "selected" ? answer.slugs.length > 0 : answer.kind === "flags" && answer.on.length > 0;
  };
  const ctx: CheckContext = {
    on: (id, option) => isOptionOn(v28Answer(quiz, id), option) || v28ChoiceValue(quiz, id) === option,
    fnbCooking: (v28ChoiceValue(quiz, "q1") || (unit.tenancyType === "F&B" ? "fnb-cooking" : "")) === "fnb-cooking",
    fireSafetyChange:
      ["q10", "q12", "q13"].some(picked) || v28YesNoValue(quiz, "q3") === "yes",
    terminal: v28ChoiceValue(quiz, "q-terminal") || unit.terminal,
    reinstatement: v53Outcome(quiz) === "reinstatement",
  };
  return CHECKS.flatMap(({ when, ifApplies, officerOnly, ...check }) => {
    if (officerOnly && role !== "officer") return [];
    const applies = when(ctx);
    if (applies === false) return [];
    return [{ ...check, ifApplies: applies === "unknown" ? (ifApplies ?? null) : null }];
  });
}
