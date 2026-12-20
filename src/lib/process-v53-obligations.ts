import { isOptionOn, type QuizState } from "@/lib/process-planned-works-quiz";
import { v28Answer, v28ChoiceValue, v28YesNoValue } from "@/lib/process-v28-quiz";
import { v53Documents, v53Outcome } from "@/lib/process-v53-documents";
import type { Unit } from "@/lib/tenancy-data";

/** One row of `process-v53-obligations.json`, built by `scripts/build-v53-obligations.py`. */
export type V53Obligation = {
  id: string;
  topic: string;
  text: string;
  /** Who the source says it applies to, word for word. */
  who: string;
  cite: string;
  doc: "RR" | "Kit";
};

export type V53Topic = { id: string; title: string; source: string };
export type V53MatchedTopic = V53Topic & { because: string };

const RR = "Renovation Requirements";
const KIT = "Tenant-Contractor Kit";

/** Headings as they appear in the source documents. */
export const V53_TOPICS: V53Topic[] = [
  { id: "rr-1", title: "General Requirements", source: `${RR} §1` },
  { id: "rr-2", title: "Security Requirements", source: `${RR} §2` },
  { id: "rr-3.1", title: "Before Commencement of Work", source: `${RR} §3.1` },
  { id: "rr-3.2", title: "Commencement of Work", source: `${RR} §3.2` },
  { id: "rr-3.4", title: "Waste Management", source: `${RR} §3.4` },
  { id: "rr-3.5", title: "After Completion of Work", source: `${RR} §3.5` },
  { id: "rr-3.6", title: "Preparation of Plans", source: `${RR} §3.6` },
  { id: "kit-renovation", title: "Renovation and Handover of Premises", source: `${KIT} §I` },
  { id: "rr-appendix-d", title: "Workplace Safety and Health Rules", source: `${RR} Appendix D` },
  { id: "rr-appendix-b", title: "Blacklisting, Charges and Stop Work Orders", source: `${RR} Appendix B` },
  { id: "rr-3.3", title: "Pest Control Measures", source: `${RR} §3.3` },
  { id: "rr-3.7", title: "Building Information Modelling (BIM)", source: `${RR} §3.7` },
  { id: "rr-4.1", title: "Architectural Works", source: `${RR} §4.1` },
  { id: "rr-4.2", title: "Event Setup", source: `${RR} §4.2` },
  { id: "rr-4.3", title: "Structural Installation", source: `${RR} §4.3–4.4, 6.7` },
  { id: "rr-5.1", title: "Electrical System", source: `${RR} §5.1, 6.1–6.2` },
  { id: "rr-5.2", title: "Air-Conditioning System", source: `${RR} §5.2, 6.6` },
  { id: "rr-5.3", title: "Mechanical Ventilation System", source: `${RR} §5.3` },
  { id: "rr-5.4", title: "Fire Protection and Detection", source: `${RR} §5.4, 6.3, 6.5, Annex C` },
  { id: "rr-5.5", title: "Gas Pipes and Detection", source: `${RR} §5.5, 6.8` },
  { id: "rr-5.6", title: "Portable Grease Trap", source: `${RR} §5.6` },
  { id: "rr-5.7", title: "Auto Door Installation", source: `${RR} §5.7` },
  { id: "rr-5.8", title: "Public Address (PA) System", source: `${RR} §5.8` },
  { id: "rr-5.9", title: "Fire Safety Requirements", source: `${RR} §5.9` },
  { id: "rr-5.10", title: "Structured and Telecom Cabling", source: `${RR} §5.10–5.11` },
  { id: "rr-5.12", title: "Wireless Infrastructure", source: `${RR} §5.12` },
  { id: "rr-5.13", title: "Maintenance Requirements", source: `${RR} §5.13` },
  { id: "rr-5.14", title: "CCTV System", source: `${RR} §5.14` },
  { id: "rr-5.15", title: "Skytrain Permit-to-Work", source: `${RR} §5.15` },
  { id: "rr-6.9", title: "Potable, NEWater and Hot Water", source: `${RR} §6.9` },
  { id: "rr-6.10", title: "Smart Utilities Metering (T1, T2, T3)", source: `${RR} §6.10` },
  { id: "rr-6.11", title: "Metering (T4)", source: `${RR} §6.11` },
  { id: "rr-7", title: "Protection to Floor", source: `${RR} §7` },
  { id: "rr-8", title: "Hoarding Details", source: `${RR} §8` },
  { id: "rr-10", title: "Green Fit-Out Guidelines", source: `${RR} §10` },
  { id: "rr-hot-work", title: "Hot Work Permit Checklist", source: `${RR} Annex C` },
  { id: "rr-annex-d", title: "Relocating Telecom Points", source: `${RR} Annex D` },
  { id: "rr-appendix-e", title: "Performance-Based Areas", source: `${RR} Appendix E` },
  { id: "rr-annex-forms", title: "Building Maintenance Sign-In", source: `${RR} Annex form, Part 4` },
  { id: "kit-operations", title: "Running Your Unit After Opening", source: KIT },
];

export type V53ScopeKind = "systems" | "building" | "fire" | "opening" | "events";

export const V53_SCOPE_KINDS: { id: V53ScopeKind; title: string }[] = [
  { id: "systems", title: "Building systems" },
  { id: "building", title: "Building and site" },
  { id: "fire", title: "Fire safety" },
  { id: "opening", title: "After opening" },
  { id: "events", title: "Events" },
];

/**
 * When a section not matched to the answers would apply. Draft wording, summarised from each
 * section's "Applies to" lines; to be confirmed.
 */
export const V53_TOPIC_SCOPE: Record<string, { kind: V53ScopeKind; when: string }> = {
  "rr-3.3": { kind: "building", when: "If your F&B unit has ceiling boards over the kitchen or store" },
  "rr-3.7": { kind: "building", when: "If your works need a BIM model submission" },
  "rr-4.1": { kind: "building", when: "If you change walls, ceilings, floors or signage" },
  "rr-4.2": { kind: "events", when: "If you set up or take down an event" },
  "rr-4.3": { kind: "building", when: "If your works add load to or touch the building structure" },
  "rr-5.1": { kind: "systems", when: "If you add or change electrical wiring or equipment" },
  "rr-5.2": { kind: "systems", when: "If you add or change air-conditioning" },
  "rr-5.3": { kind: "systems", when: "If you add or change ventilation or cooker hoods" },
  "rr-5.4": { kind: "fire", when: "If you change sprinklers, detectors or other fire systems" },
  "rr-5.5": { kind: "systems", when: "If your unit has a gas supply or you change gas pipes" },
  "rr-5.6": { kind: "systems", when: "If your unit is an F&B outlet" },
  "rr-5.7": { kind: "systems", when: "If you install an auto door" },
  "rr-5.8": { kind: "systems", when: "If your works touch the ceiling speakers or PA system" },
  "rr-5.9": { kind: "fire", when: "If your works include hot work or affect fire systems" },
  "rr-5.10": { kind: "systems", when: "If you add data, phone or telecom cabling" },
  "rr-5.12": { kind: "systems", when: "If your fittings cover CAG's WiFi equipment" },
  "rr-5.13": { kind: "opening", when: "Once your unit opens" },
  "rr-5.14": { kind: "systems", when: "If you work near CAG's CCTV cameras" },
  "rr-5.15": { kind: "building", when: "If your works are near the Skytrain" },
  "rr-6.9": { kind: "systems", when: "If you change plumbing or the water supply" },
  "rr-6.10": { kind: "systems", when: "If your unit is in T1, T2 or T3 and you change meters" },
  "rr-6.11": { kind: "systems", when: "If your unit is in Terminal 4" },
  "rr-7": { kind: "building", when: "If your works could damage the floor" },
  "rr-8": { kind: "building", when: "If your works need hoarding" },
  "rr-10": { kind: "systems", when: "If you install or remove air-conditioners" },
  "rr-hot-work": { kind: "fire", when: "If your works include hot work" },
  "rr-annex-d": { kind: "systems", when: "If you move telecom points" },
  "rr-appendix-e": { kind: "fire", when: "If your unit is in a performance-based fire safety area" },
  "rr-annex-forms": { kind: "fire", when: "If your works need fire alarm isolation" },
  "kit-operations": { kind: "opening", when: "Once your unit opens" },
};

/** Sections whose heading says they apply to every renovation, or that set the rules of the permit itself. */
const EVERY_PROJECT = new Set([
  "rr-1",
  "rr-2",
  "rr-3.1",
  "rr-3.2",
  "rr-3.4",
  "rr-3.5",
  "rr-3.6",
  "kit-renovation",
  "rr-appendix-d",
  "rr-appendix-b",
]);

export type V53Phase = "before" | "during" | "after";

export const V53_PHASES: { id: V53Phase; title: string }[] = [
  { id: "before", title: "Before renovation" },
  { id: "during", title: "During renovation" },
  { id: "after", title: "After renovation" },
];

const BEFORE = new Set(["rr-1", "rr-2", "rr-3.1", "rr-3.6", "rr-3.7"]);
const AFTER = new Set(["rr-3.5", "kit-renovation", "rr-5.13", "kit-operations"]);

/** When in the job a section is read. Trade sections that span the job sit in During. */
export function v53TopicPhase(id: string): V53Phase {
  if (BEFORE.has(id)) return "before";
  if (AFTER.has(id)) return "after";
  return "during";
}

export type V53TopicGroups = {
  every: V53Topic[];
  answers: V53MatchedTopic[];
  other: V53Topic[];
};

/**
 * Topics are matched to answers at section level only. A section joins "your answers" when its
 * heading names the work an answer picked. Each obligation inside keeps the source's own wording.
 */
export function v53ObligationTopics(quiz: QuizState, unit: Unit, permits: string[] = []): V53TopicGroups {
  if (v53Outcome(quiz) === "none") return { every: [], answers: [], other: [] };
  const on = (id: string, option: string) => isOptionOn(v28Answer(quiz, id), option);
  const yes = (id: string) => v28YesNoValue(quiz, id) === "yes";
  const picked = (id: string) => {
    const answer = v28Answer(quiz, id);
    return answer.kind === "selected" ? answer.slugs.length > 0 : answer.kind === "flags" && answer.on.length > 0;
  };
  const use = v28ChoiceValue(quiz, "q1") || (unit.tenancyType === "F&B" ? "fnb-cooking" : "");
  const fnb = use === "fnb-dry" || use === "fnb-cooking";
  const terminal = v28ChoiceValue(quiz, "q-terminal") || unit.terminal;
  const hoarding = v53Documents(quiz, unit).some(
    (doc) => doc.name.startsWith("Hoarding Plan") && doc.group !== "maybe",
  );

  const permit = (word: string) => permits.find((name) => name.toLowerCase().includes(word));

  const reasons: Record<string, string | null> = {
    "rr-3.3": fnb || use === "lounge" ? "F&B or lounge premises" : on("q17", "pest-mesh") ? "Pest-prevention mesh" : null,
    "rr-3.7": yes("q-bim") ? "BIM submission needed" : permit("bim") ?? null,
    "rr-4.1": picked("q7") ? "Architectural works" : permit("architectural") ?? null,
    "rr-4.2": use === "event" ? "Event space" : null,
    "rr-4.3":
      on("q7", "structural-elements") || on("q7", "floor-hacking") || on("q7", "slab-coring") || on("q14", "hacking-coring")
        ? "Structural, hacking or coring works"
        : null,
    "rr-5.1": on("q9", "electrical") ? "Electrical works" : null,
    "rr-5.2": on("q9", "acmv") ? "Air-conditioning works" : picked("q-heat") ? "Heat-load changes" : null,
    "rr-5.4":
      picked("q10") || yes("q11") || on("q9", "sprinkler-pipe") ? "Fire protection or detection works" : null,
    "rr-5.5": yes("q-town-gas") ? "Town Gas" : on("q15", "lpg") ? "LPG" : null,
    "rr-5.6": on("q17", "grease-trap") ? "Grease trap" : fnb ? "F&B premises" : null,
    "rr-5.8": on("q9", "pa") || yes("q-own-pa") ? "PA or sound system" : null,
    "rr-5.9": picked("q12") || picked("q13") ? "Exit, fire-rated or occupant-load changes" : null,
    "rr-5.10": on("q9", "data-cabling") || on("q9", "telco-cabling") ? "Data or telecom cabling" : null,
    "rr-5.12": yes("q-wifi") ? "Wi-Fi equipment concealed" : null,
    "rr-6.9": on("q9", "plumbing") || on("q17", "new-pipes") ? "Plumbing works" : null,
    "rr-6.10": on("q9", "electrical") && terminal !== "T4" ? `Electrical works in ${terminal}` : null,
    "rr-6.11": on("q9", "electrical") && terminal === "T4" ? "Electrical works in T4" : null,
    "rr-8": hoarding ? "Hoarding is needed" : null,
    "rr-5.15": permit("skytrain") ?? null,
    "rr-hot-work": on("q14", "hot-works") ? "Hot works" : null,
  };

  const groups: V53TopicGroups = { every: [], answers: [], other: [] };
  for (const topic of V53_TOPICS) {
    const because = reasons[topic.id];
    if (EVERY_PROJECT.has(topic.id)) groups.every.push(topic);
    else if (because) groups.answers.push({ ...topic, because });
    else groups.other.push(topic);
  }
  return groups;
}

const SECTION_TOPIC: Record<string, string> = {
  "1": "rr-1", "2": "rr-2", "3.1": "rr-3.1", "3.2": "rr-3.2", "3.3": "rr-3.3", "3.4": "rr-3.4",
  "3.5": "rr-3.5", "3.6": "rr-3.6", "3.7": "rr-3.7", "4.1": "rr-4.1", "4.2": "rr-4.2", "4.3": "rr-4.3",
  "4.4": "rr-4.3", "5.1": "rr-5.1", "5.2": "rr-5.2", "5.3": "rr-5.3", "5.4": "rr-5.4", "5.5": "rr-5.5",
  "5.6": "rr-5.6", "5.7": "rr-5.7", "5.8": "rr-5.8", "5.9": "rr-5.9", "5.10": "rr-5.10", "5.11": "rr-5.10",
  "5.12": "rr-5.12", "5.13": "rr-5.13", "5.14": "rr-5.14", "5.15": "rr-5.15", "6.1": "rr-5.1", "6.2": "rr-5.1",
  "6.3": "rr-5.4", "6.5": "rr-5.4", "6.6": "rr-5.2", "6.7": "rr-4.3", "6.8": "rr-5.5", "6.9": "rr-6.9",
  "6.10": "rr-6.10", "6.11": "rr-6.11", "7": "rr-7", "8": "rr-8", "10": "rr-10",
};

/** The topic a guideline's first clause belongs to, for example "RR 3.6.5" is Preparation of Plans. */
export function v53TopicForCite(cite: string): string | null {
  if (/^RR\s+App(?:endix)?\s+D\b/i.test(cite)) return "rr-appendix-d";
  if (/^RR\s+App(?:endix)?\s+B\b/i.test(cite)) return "rr-appendix-b";
  const match = cite.match(/^RR\s+(\d+)(?:\.(\d+))?/);
  if (!match) return null;
  const [, top, sub] = match;
  return (sub && SECTION_TOPIC[`${top}.${sub}`]) || SECTION_TOPIC[top] || null;
}

/** A plain-words guideline that leads its topic. The quoted source rows sit under it. */
export type V53Summary = {
  id: string;
  topic: string;
  phase: string;
  title: string;
  body: string | null;
  cite: string;
  /** The work the guideline is for, used as the reason when it brings its topic forward. */
  work: string;
};

/** A topic with a plain-words guideline for this project's works is never left in Other topics. */
export function v53WithSummaries(groups: V53TopicGroups, summaries: V53Summary[]): V53TopicGroups {
  const reasonFor = new Map<string, string>();
  for (const summary of summaries) {
    if (!reasonFor.has(summary.topic)) reasonFor.set(summary.topic, summary.work);
  }
  const moved = groups.other.filter((topic) => reasonFor.has(topic.id));
  if (moved.length === 0) return groups;
  const order = new Map(V53_TOPICS.map((topic, index) => [topic.id, index]));
  return {
    every: groups.every,
    answers: [...groups.answers, ...moved.map((topic) => ({ ...topic, because: reasonFor.get(topic.id)! }))].sort(
      (a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0),
    ),
    other: groups.other.filter((topic) => !reasonFor.has(topic.id)),
  };
}

let cache: Promise<V53Obligation[]> | null = null;

/** The list is 1,126 rows, so it loads with the results page and not with the app. */
export function loadV53Obligations() {
  cache ??= import("@/lib/process-v53-obligations.json").then((mod) => mod.default as V53Obligation[]);
  return cache;
}
