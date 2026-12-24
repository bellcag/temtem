import { v54CheckBecause } from "@/lib/process-v54";
import type { V53Check } from "@/lib/process-v53-checks";
import { V53_PHASES, type V53Phase, type V53Topic } from "@/lib/process-v53-obligations";

/** People Involved where v55 differs from the blueprint row. The blueprint names only AES for TGFS. */
export const V55_CHECK_PEOPLE: Record<string, string> = {
  "total-gas-flooding-system-test": "AES, Contractor",
  "fssd-notice-of-approval": "Contractor, Tenant, AES",
  "gas-leak-test": "AES, Contractor, IFM",
  "fire-safety-certification-submission": "Tenant, Qualified Person, AES",
};

/** v55 results, Full Guide, and print. Other checks keep the earlier required-because line. */
const V55_CHECK_REQUIRED: Record<string, string> = {
  "confirm-fire-safety-submission-route": "Required for fire safety changes",
  "qualified-person-letter-of-undertaking": "Required for taking over an existing unit",
  "fssd-notice-of-approval": "Required for fire protection changes",
  "temporary-power-request": "Required for units without a permanent meter",
  "fire-safety-certification-submission": "Required for fire safety changes",
  "waterproofing-and-ponding-test": "Required for waterproofing works",
  "ceiling-inspection-sign-off": "Required for ceiling works",
  "kitchen-fire-suppression-test": "Required for cooking with open flames or deep frying",
  "gas-leak-test": "Required for LPG gas works",
  "total-gas-flooding-system-test": "Required for units with a server or computer room",
};

export function v55CheckRequired(check: V53Check) {
  return (
    V55_CHECK_REQUIRED[check.id] ??
    (check.ifApplies
      ? `Required ${check.ifApplies.replace(/^If\s+/i, "if ")}`
      : `Required because your answers include ${v54CheckBecause(check)}`)
  );
}

/** Grey reason after the bold lead in the JourneyStep `Condition=Footer` strip. */
export const V55_CHECK_WHY: Record<string, string> = {
  "confirm-fire-safety-submission-route": "The route decides which fire safety submission your QP prepares.",
  "qualified-person-letter-of-undertaking": "Someone has to take responsibility for what the last tenant left behind.",
  "fssd-notice-of-approval": "SCDF has to approve fire safety changes before and after your works.",
  "temporary-power-request": "Works can’t run on site without a power supply.",
  "fire-safety-certification-submission": "Your unit can’t open until the fire safety changes are certified.",
  "waterproofing-and-ponding-test": "A leaking wet area can damage the terminal around your unit.",
  "ceiling-inspection-sign-off": "Opening the ceiling can affect the sprinklers and detectors above it.",
  "kitchen-fire-suppression-test": "Open flames and deep fryers need automatic fire suppression.",
  "gas-leak-test": "Gas work has to be proven safe before the supply is turned on.",
  "total-gas-flooding-system-test": "Server rooms are protected by gas, so the system has to be proven to work.",
  "stc-disconnection": "Your security deposit is released only after the cabling is handed back.",
};

/**
 * v55 check wording, written like `exports/tempo-screening-dls.html`:
 * at most two lines, what you do, then what happens next.
 * v53 and v54 keep the long blueprint points in `process-v53-checks.ts`.
 */
export const V55_CHECK_POINTS: Record<string, string[]> = {
  "confirm-fire-safety-submission-route": [
    "Your QP confirms in writing whether your works need a Fire Safety Certificate (FSC) or only a Minor Addition & Alteration (MAA) submission.",
    "Do this before you prepare the permit documents. The wrong route is a common cause of rejected or late submissions.",
  ],
  "qualified-person-letter-of-undertaking": [
    "Your QP endorses a letter taking responsibility for items you take over, usually the hoarding.",
    "Email it to your Project Officer. It isn’t submitted in OneCalendar.",
  ],
  "fssd-notice-of-approval": [
    "Submit the FSSD Notice of Approval in OneCalendar. Confirm timing with your Project Officer and AES.",
    "File it again with your opening submission, with as-built drawings and the Certificate of Fitness.",
  ],
  "temporary-power-request": [
    "Request temporary power in OneCalendar.",
    "IFM switches on the temporary supply on site.",
  ],
  "fire-safety-certification-submission": [
    "Submit the FSC, MAA or Temporary Fire Permit, whichever route your QP confirmed.",
    "You can’t occupy the unit until AES has it.",
    "AES reviews it at the Pre-Opening Inspection.",
  ],
  "waterproofing-and-ponding-test": [
    "Use a CAG-approved waterproofing system with a 5- or 10-year warranty that matches your lease.",
    "IFM checks it and watches a 48-hour ponding test. Lay floor finishes only after IFM is satisfied.",
  ],
  "ceiling-inspection-sign-off": [
    "IFM inspects the ceiling with you, using the signed Pre-Ceiling Opening Inspection Form.",
    "AES checks it again at the Pre-Opening Inspection.",
  ],
  "kitchen-fire-suppression-test": [
    "Fit an AES-approved suppression system over every open-flame or deep-frying range, linked to the fire alarm.",
    "Your QP shows it in the FSSD drawings.",
    "AES checks the test at the Pre-Opening Inspection.",
  ],
  "gas-leak-test": [
    "Use City Energy or a Licensed Gas Service Worker. Get City Energy’s written approval before touching existing gas pipes.",
    "Live gas connections happen only between 12:01am and 5:00am.",
    "AES checks the leak test at the Pre-Opening Inspection.",
  ],
  "total-gas-flooding-system-test": [
    "Test the Total Gas Flooding System in your server or computer room.",
    "AES checks the test at the Pre-Opening Inspection, and confirms it in OneCalendar.",
  ],
  "stc-disconnection": [
    "IFM checks your rectifications, then signs the takeover form with you.",
    "Your Project Officer gets a copy and releases your security deposit.",
  ],
};

/**
 * Guideline groups by type of work, from the Tenant Management Service Blueprint board.
 * Each group holds whole source sections. A section never splits across groups.
 * Two sections moved from the board's handover group so each sits with the phase it is read in:
 * Renovation and Handover of Premises to site rules, Performance-Based Areas to fire safety.
 */
const V55_WORK_GROUPS: { title: string; topics: string[] }[] = [
  {
    title: "Every job: site rules",
    topics: [
      "kit-renovation",
      "rr-1",
      "rr-2",
      "rr-3.1",
      "rr-3.2",
      "rr-3.3",
      "rr-3.4",
      "rr-3.6",
      "rr-3.7",
      "rr-appendix-b",
      "rr-appendix-d",
      "rr-8",
      "rr-10",
      "rr-annex-forms",
      "rr-5.15",
    ],
  },
  { title: "Fire safety and hot work", topics: ["rr-appendix-e", "rr-5.4", "rr-5.9", "rr-hot-work"] },
  { title: "Electrical and metering", topics: ["rr-5.1", "rr-6.10", "rr-6.11"] },
  { title: "Walls, ceiling, floor, shopfront", topics: ["rr-4.1", "rr-4.3", "rr-5.7"] },
  {
    title: "Cabling, CCTV, PA, wireless",
    topics: ["rr-5.10", "rr-5.12", "rr-5.14", "rr-5.8", "rr-annex-d"],
  },
  { title: "Plumbing, water and gas", topics: ["rr-5.5", "rr-5.6", "rr-6.9"] },
  { title: "Air-con and ventilation", topics: ["rr-5.2", "rr-5.3"] },
  { title: "Events", topics: ["rr-4.2"] },
  { title: "Finishing and running your unit", topics: ["rr-3.5", "kit-operations", "rr-5.13"] },
];

export type V55GuideTopic = V53Topic & { because?: string; when?: string };

/** "Renovation Requirements §4.3–4.4, 6.7" reads "Renovation Requirements, Sections 4.3–4.4 and 6.7". v53 and v54 keep the § form. */
export function v55TopicSource(topic: V53Topic) {
  const [, doc, rest] = topic.source.match(/^(Renovation Requirements|Tenant-Contractor Kit) (.+)$/) ?? [];
  if (!doc) return topic.source;
  if (!rest.startsWith("§")) return `${doc}, ${rest}`;
  const parts = rest.slice(1);
  const word = /[,–]/.test(parts) ? "Sections" : "Section";
  return `${doc}, ${word} ${parts.replace(/, ([^,]+)$/, " and $1")}`;
}

/** The line under a section title. A Tenant-Contractor Kit section shows none; each guideline inside it still names its source. */
export function v55TopicLine(topic: V55GuideTopic) {
  if (topic.because) return `Applies because of your answer: ${topic.because}`;
  if (topic.when) return topic.when;
  return topic.source.startsWith("Tenant-Contractor Kit") ? null : v55TopicSource(topic);
}

/** Draft placement, one phase per whole section; to be confirmed with CAG. v53 and v54 keep their own map. */
const V55_BEFORE = new Set([
  "kit-renovation",
  "rr-1",
  "rr-2",
  "rr-3.1",
  "rr-3.6",
  "rr-3.7",
  "rr-appendix-e",
]);
const V55_AFTER = new Set(["rr-3.5", "rr-5.13", "kit-operations"]);

function v55TopicPhase(id: string): V53Phase {
  if (V55_BEFORE.has(id)) return "before";
  if (V55_AFTER.has(id)) return "after";
  return "during";
}

/** Sections picked by an answer first, then those for every project, then the "If you…" sections. */
function topicRank(topic: V55GuideTopic) {
  if (topic.because) return 0;
  return topic.when ? 2 : 1;
}

/** Guidelines by phase, then by type of work. The results page and the print sheet both read this. */
export function v55GuidePhases(topics: V55GuideTopic[]) {
  const placed = new Set(V55_WORK_GROUPS.flatMap((group) => group.topics));
  const all = [
    ...V55_WORK_GROUPS,
    { title: "Other sections", topics: topics.filter((topic) => !placed.has(topic.id)).map((topic) => topic.id) },
  ];
  const byId = new Map(topics.map((topic) => [topic.id, topic]));
  return V53_PHASES.map((phase) => ({
    ...phase,
    groups: all
      .map((group) => ({
        title: group.title,
        topics: group.topics
          .flatMap((id) => byId.get(id) ?? [])
          .filter((topic) => v55TopicPhase(topic.id) === phase.id)
          .sort((a, b) => topicRank(a) - topicRank(b)),
      }))
      .filter((group) => group.topics.length > 0),
  })).filter((phase) => phase.groups.length > 0);
}
