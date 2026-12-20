import { useMemo, useState, type ReactNode } from "react";
import { ArrowRight, BookOpen, Check, ClipboardList, FileText, Info, Stamp, type LucideIcon } from "lucide-react";
import { ActionButton } from "@/components/dls/ActionButton";
import type { Role } from "@/lib/app-state";
import type { V35DocSummary } from "@/lib/process-v28-screener";
import {
  v28Answer,
  v28VisibleSections,
  v28YesNoValue,
  type V28Field,
} from "@/lib/process-v28-quiz";
import { tagAppliesToUnit } from "@/lib/process-guide";
import { copyForRole, STEP_RULES, type GuideRule } from "@/lib/process-rules-v6";
import type { QuizState } from "@/lib/process-planned-works-quiz";
import type { Unit } from "@/lib/tenancy-data";
import { V53ChecksBody } from "@/components/v53/Checks";
import { v53Checks } from "@/lib/process-v53-checks";
import { V53PermitsAndDocuments } from "@/components/v53/PermitsAndDocuments";
import { useV53Obligations, v53ObligationCount, V53ObligationsBody } from "@/components/v53/Obligations";
import { v53ObligationTopics, v53TopicForCite, v53WithSummaries, type V53Summary } from "@/lib/process-v53-obligations";
import { v53AnswerFacts, v53DocumentCounts, v53Documents, v53Outcome } from "@/lib/process-v53-documents";
import { cn } from "@/lib/utils";

type Phase = "before" | "while" | "after";

type GuideItem = {
  id: string;
  phase: Phase;
  title: string;
  body: string | null;
  cite: string;
};

type GuideGroup = {
  id: string;
  title: string;
  permit: string;
  items: GuideItem[];
};

const PHASE_LABEL: Record<Phase, string> = {
  before: "Before you start",
  while: "While you work",
  after: "When you finish",
};

const GUIDE_SOURCES: { title: string; permit: string; workIf: string; when: (keys: Set<string>) => boolean }[] = [
  {
    title: "Welding, cutting, grinding or open flame",
    permit: "Hotwork",
    workIf: "hot work",
    when: (keys) => keys.has("q14:hot-works"),
  },
  {
    title: "Work above the ceiling",
    permit: "Ceiling",
    workIf: "ceiling works",
    when: (keys) => keys.has("q7:ceiling-works") || keys.has("q8:above-ceiling"),
  },
  {
    title: "Work near fire detectors and sprinklers",
    permit: "Fire Alarm Isolation",
    workIf: "fire alarm isolation or sprinkler drain",
    when: (keys) =>
      keys.has("q11:yes") ||
      keys.has("q14:alarm-sprinkler-risk") ||
      [...keys].some((key) => key.startsWith("q10:")),
  },
  {
    title: "Electrical wiring or equipment",
    permit: "MEP Changes",
    workIf: "electrical works",
    when: (keys) => keys.has("q9:electrical"),
  },
  {
    title: "Gas supply",
    permit: "Gas",
    workIf: "gas",
    when: (keys) => keys.has("q15:lpg"),
  },
  {
    title: "Open-flame cooking or deep frying",
    permit: "Kitchen",
    workIf: "open flame or deep frying",
    when: (keys) => keys.has("q15:cooking"),
  },
  {
    title: "Work near the Skytrain",
    permit: "Skytrain",
    workIf: "works near Skytrain",
    when: (keys) => keys.has("q18:skytrain"),
  },
  {
    title: "Roof access",
    permit: "Roof",
    workIf: "roof works",
    when: (keys) => keys.has("q8:roof") || keys.has("q18:roof"),
  },
  {
    title: "Sprinkler pipework",
    permit: "Sprinkler",
    workIf: "sprinkler A&A",
    when: (keys) => keys.has("q9:sprinkler-pipe"),
  },
  {
    title: "Structured cabling",
    permit: "Structured Cabling",
    workIf: "T3 structured cabling",
    when: (keys) => keys.has("q9:data-cabling") || keys.has("q9:telco-cabling"),
  },
];

function selectedKeys(quiz: QuizState) {
  const keys = new Set<string>();
  for (const section of v28VisibleSections(quiz)) {
    for (const field of section.fields) {
      if (field.kind === "yesno") {
        const value = v28YesNoValue(quiz, field.id);
        if (value === "yes") keys.add(`${field.id}:yes`);
        continue;
      }
      if (field.kind !== "checks") continue;
      const answer = v28Answer(quiz, field.id);
      const ids =
        answer.kind === "selected" ? answer.slugs : answer.kind === "flags" ? answer.on : [];
      for (const id of ids) {
        if (id === "none" || id === "not-sure") continue;
        keys.add(`${field.id}:${id}`);
      }
    }
  }
  return keys;
}

function workTypeCount(quiz: QuizState) {
  let count = 0;
  for (const section of v28VisibleSections(quiz)) {
    for (const field of section.fields) {
      if (!isWorkField(field)) continue;
      const answer = v28Answer(quiz, field.id);
      const ids =
        answer.kind === "selected" ? answer.slugs : answer.kind === "flags" ? answer.on : [];
      count += ids.filter((id) => id !== "none" && id !== "not-sure").length;
    }
  }
  return count;
}

function isWorkField(field: V28Field) {
  return field.kind === "checks" && (field.id === "q7" || field.id === "q8" || field.id === "q9" || field.id === "q10" || field.id === "q12" || field.id === "q13" || field.id === "q14" || field.id === "q15" || field.id === "q17" || field.id === "q18");
}

function phaseFor(stepKey: string): Phase {
  if (/Pre-Opening|Opening::|As-Built|Handover|Takeover/.test(stepKey)) return "after";
  if (/Permit Application|Pre-Kickoff|Kickoff::|Design Review|Pre-Renovation|Onboarding/.test(stepKey)) {
    return "before";
  }
  return "while";
}

function splitRule(text: string) {
  const cut = text.indexOf(". ");
  if (cut > 24 && cut < 96) {
    return { title: text.slice(0, cut + 1), body: text.slice(cut + 2) };
  }
  if (text.length <= 120) return { title: text, body: null as string | null };
  const clipped = text.slice(0, 96).replace(/\s+\S*$/, "");
  return { title: `${clipped}…`, body: text };
}

function rulesFor(workIf: string, role: Role, unit: Unit): GuideItem[] {
  const seen = new Set<string>();
  const items: GuideItem[] = [];
  for (const [stepKey, rules] of Object.entries(STEP_RULES) as [string, GuideRule[]][]) {
    for (const rule of rules) {
      if (rule.workIf !== workIf) continue;
      if (rule.roles && !rule.roles.includes(role)) continue;
      if (rule.tag && !tagAppliesToUnit(rule.tag, unit)) continue;
      if (role === "tenant" && rule.kind === "submit") continue;
      const text = copyForRole(rule.text, role).trim();
      if (!text) continue;
      const id = `${rule.cite}|${text}`;
      if (seen.has(id)) continue;
      seen.add(id);
      const split = splitRule(text);
      items.push({ id, phase: phaseFor(stepKey), cite: rule.cite, ...split });
    }
  }
  return items;
}

function guideGroups(quiz: QuizState, role: Role, unit: Unit): GuideGroup[] {
  const keys = selectedKeys(quiz);
  return GUIDE_SOURCES.flatMap((source) => {
    if (!source.when(keys)) return [];
    const items = rulesFor(source.workIf, role, unit);
    if (items.length === 0) return [];
    return [{ id: source.workIf, title: source.title, permit: source.permit, items }];
  });
}

function terminalLabel(terminal: Unit["terminal"]) {
  if (terminal === "Jewel") return "Jewel";
  return `Terminal ${terminal.slice(1)}`;
}

function countLabel(count: number, one: string, many: string) {
  if (count === 1) return `1 ${one}`;
  return `${count} ${many}`;
}

/** 32px keeps 1. and 18. on the same right edge. Text starts 8px after that. */
function Numbered({ n, children, className }: { n: number; children: ReactNode; className?: string }) {
  return (
    <li className={cn("grid grid-cols-[32px_minmax(0,1fr)] items-start gap-2", className)}>
      <span className="text-right text-sm leading-[18px] tabular-nums text-grey-500">{n}.</span>
      <div className="min-w-0">{children}</div>
    </li>
  );
}

function ConfirmCard({
  id,
  title,
  count,
  icon: Icon,
  children,
}: {
  id?: string;
  title: string;
  count: string;
  icon?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <article id={id} className="scroll-mt-6 overflow-hidden rounded-[var(--radius-md)] border border-grey-100 bg-white">
      <header className="flex items-center gap-3 border-b border-purple-100 bg-purple-50 px-5 py-4 tablet:px-8">
        {Icon ? (
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-purple-600 text-white">
            <Icon className="size-4" aria-hidden />
          </span>
        ) : null}
        <h3 className="min-w-0 flex-1 text-base leading-5 font-bold text-black">{title}</h3>
        <span className="shrink-0 rounded-full bg-white px-3 py-1 text-sm leading-[18px] font-bold tabular-nums text-purple-700">
          {count}
        </span>
      </header>
      {children}
    </article>
  );
}

export function V53QuestionnaireResults({
  hasPermit,
  permits,
  docSummary,
  documents,
  guideSteps,
  hasGuide,
  canWrite,
  role,
  unit,
  quiz,
  onScreen,
  onGuide,
}: {
  hasPermit: boolean;
  permits: string[];
  docSummary: V35DocSummary | null;
  documents: string[];
  guideSteps: string[];
  hasGuide: boolean;
  canWrite: boolean;
  role: Role;
  unit: Unit;
  quiz: QuizState;
  onScreen: () => void;
  onGuide: () => void;
}) {
  const checkList = useMemo(() => v53Checks(quiz, unit, role), [quiz, unit, role]);
  const checks = checkList.filter((check) => !check.ifApplies).map((check) => check.title);
  const maybeChecks = checkList.length - checks.length;
  const checkCount = (one: string, many: string) =>
    [checks.length > 0 ? countLabel(checks.length, one, many) : "", maybeChecks > 0 ? `${maybeChecks} may apply` : ""]
      .filter(Boolean)
      .join(" · ");
  const groups = useMemo(() => (hasPermit ? guideGroups(quiz, role, unit) : []), [hasPermit, quiz, role, unit]);
  const docs = hasPermit ? v53Documents(quiz, unit) : [];
  const docCounts = v53DocumentCounts(docs);
  const obligationRows = useV53Obligations();
  const summaries = useMemo<V53Summary[]>(
    () =>
      groups.flatMap((group) =>
        group.items.flatMap((item) => {
          const topic = v53TopicForCite(item.cite);
          return topic
            ? [{ id: item.id, topic, phase: PHASE_LABEL[item.phase], title: item.title, body: item.body, cite: item.cite, work: group.title }]
            : [];
        }),
      ),
    [groups],
  );
  const obligationGroups = useMemo(
    () => v53WithSummaries(v53ObligationTopics(quiz, unit, hasPermit ? permits : []), summaries),
    [quiz, unit, hasPermit, permits, summaries],
  );
  const shownTopics = [...obligationGroups.every, ...obligationGroups.answers];
  const obligationCount = v53ObligationCount(obligationRows, shownTopics, summaries);
  const types = workTypeCount(quiz);

  const outcome = hasPermit ? v53Outcome(quiz) : "none";
  const permitWord = countLabel(Math.max(permits.length, 1), "Permit", "Permits");
  const title = outcome === "extension"
    ? "Extend Your Works Permit"
    : outcome === "reinstatement"
      ? `Reinstatement Needs ${permitWord}`
      : outcome === "additional"
        ? `Additional Works Need ${permitWord}`
        : hasPermit
    ? `Your Project Needs ${permitWord}`
    : checks.length > 0
      ? "Proceed Once the CAG Checks Are Complete"
      : "You May Proceed with These Works";

  const answerFacts = v53AnswerFacts(quiz, unit);
  const facts = answerFacts.length > 0
    ? answerFacts
    : [
        terminalLabel(unit.terminal),
        unit.tenancyType,
        types > 0 ? countLabel(types, "type of work", "types of work") : null,
      ].filter((fact): fact is string => Boolean(fact));
  const lead =
    outcome === "extension"
      ? "Same scope, new dates. Upload your updated Work Schedule and extend each permit in OneCalendar."
      : outcome === "additional"
        ? "These permits cover the new scope only. Your earlier approval still covers the original works."
        : outcome === "reinstatement"
          ? "Returning the unit to its original condition. Screening is next: upload your documents to check them before you apply."
          : hasPermit
            ? "Screening is next: upload your documents to check them before you apply in OneCalendar."
            : checks.length > 0
              ? "No permit application. Complete the CAG checks below before work starts."
              : "No permit application. Share your works dates with your Project Officer.";


  const permitCard = hasPermit ? (
    <ConfirmCard
      id="v53-permits"
      title={outcome === "extension" ? "Permits to extend" : "Permits and documents"}
      count={`${countLabel(permits.length, "permit", "permits")} · ${countLabel(docs.length, "document", "documents")}`}
      icon={Stamp}
    >
      <V53PermitsAndDocuments permits={permits} docs={docs} />
    </ConfirmCard>
  ) : null;

  const checksPanel = checkList.length > 0 ? <V53ChecksBody checks={checkList} /> : null;


  const nextSteps = !hasPermit && checks.length > 0 ? (
    <ConfirmCard title="What to do next" count="2 steps">
      <ol className="flex flex-col gap-4 px-5 py-4 tablet:px-8">
        <Numbered n={1}>
          <span className="block text-sm leading-[18px] font-bold text-black">Share your works dates</span>
          <span className="mt-1 block text-sm leading-[18px] text-grey-600">
            Tell your Project Officer when the works start and end.
          </span>
        </Numbered>
        <Numbered n={2}>
          <span className="block text-sm leading-[18px] font-bold text-black">Flag changes early</span>
          <span className="mt-1 block text-sm leading-[18px] text-grey-600">
            If the scope changes, come back and update these answers before work starts.
          </span>
        </Numbered>
      </ol>
    </ConfirmCard>
  ) : null;

  const screenLabel = hasPermit ? (canWrite ? "Start Screening" : "View Screening") : "View Full Guide";

  const jump = (target: string) =>
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const knowRows = [
    hasPermit
      ? {
          target: "v53-documents",
          icon: FileText,
          label:
            docCounts.maybe > 0
              ? `${countLabel(docCounts.needed, "document", "documents")} · ${docCounts.maybe} may be needed`
              : countLabel(docCounts.needed, "document to upload", "documents to upload"),
        }
      : null,
    checkList.length > 0 ? { target: "v53-checks", icon: ClipboardList, label: checkCount("check before opening", "checks before opening") } : null,
    shownTopics.length > 0 && obligationRows
      ? { target: "v53-obligations", icon: BookOpen, label: countLabel(obligationCount, "guideline that applies", "guidelines that apply") }
      : null,
  ].filter((row): row is { target: string; icon: LucideIcon; label: string } => row !== null);

  const path: { label: string; note: string; state: "done" | "next" | "later" }[] = hasPermit
    ? [
        { label: "Questionnaire", note: "Answers confirmed", state: "done" },
        { label: "Screening", note: "Not started. Upload your documents here.", state: "next" },
        { label: "Apply in OneCalendar", note: "After screening passes", state: "later" },
      ]
    : [
        { label: "Questionnaire", note: "Answers confirmed", state: "done" },
        { label: "CAG checks", note: "Complete each check with IFM, ARS or your QP", state: "next" },
        { label: "Start works", note: "Once every check is signed off", state: "later" },
      ];

  const verdict = (
    <div className={cn("overflow-hidden rounded-[var(--radius-lg)]", hasPermit ? "bg-purple-600 text-white" : "bg-grey-700 text-white")}>
      <div className="px-6 pt-6 pb-4">
        <p className="text-sm leading-[18px] font-bold opacity-80">{outcome === "extension" ? "You need to extend" : hasPermit ? "You need to apply for" : "Permits needed"}</p>
        <button
          type="button"
          onClick={() => jump(hasPermit ? "v53-permits" : "v53-checks")}
          className="mt-1 flex items-baseline gap-2 text-left focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_white]"
        >
          <span className="text-[48px] leading-[56px] font-bold tabular-nums">{hasPermit ? permits.length : 0}</span>
          <span className="text-xl leading-6 font-bold">{hasPermit && permits.length === 1 ? "permit" : "permits"}</span>
        </button>
      </div>
      {knowRows.length > 0 ? (
        <div className="flex flex-col gap-2 px-4 pb-4">
          {knowRows.map(({ target, icon: Icon, label }) => (
            <button
              key={target}
              type="button"
              onClick={() => jump(target)}
              className="flex items-center gap-3 rounded-[var(--radius-md)] bg-white/15 px-4 py-3 text-left text-sm leading-[18px] font-bold hover:bg-white/25 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_white]"
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              <span className="min-w-0 flex-1">{label}</span>
              <ArrowRight className="size-4 shrink-0 opacity-80" aria-hidden />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );

  const progress = (
    <div className="rounded-[var(--radius-lg)] border border-grey-100 bg-white px-6 py-6">
      <p className="text-base leading-5 font-bold text-black">Where you are</p>
      <ol className="mt-4 flex flex-col">
        {path.map((step, index) => {
          const last = index === path.length - 1;
          return (
            <li key={step.label} className="grid grid-cols-[24px_minmax(0,1fr)] gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full",
                    step.state === "done" && "bg-purple-600 text-white",
                    step.state === "next" && "border-2 border-purple-600 bg-white",
                    step.state === "later" && "border-2 border-grey-200 bg-white",
                  )}
                >
                  {step.state === "done" ? <Check className="size-4" aria-hidden /> : null}
                  {step.state === "next" ? <span className="size-2 rounded-full bg-purple-600" /> : null}
                </span>
                {!last ? (
                  <span className={cn("my-1 w-0.5 flex-1", step.state === "done" ? "bg-purple-600" : "bg-grey-100")} />
                ) : null}
              </div>
              <div className={cn("min-w-0", !last && "pb-6")}>
                <p
                  className={cn(
                    "text-sm leading-6 font-bold",
                    step.state === "later" ? "text-grey-500" : "text-black",
                  )}
                >
                  {step.label}
                  {step.state === "next" ? (
                    <span className="ml-2 rounded-full bg-purple-100 px-2 py-0.5 text-xs leading-4 text-purple-700">Next</span>
                  ) : null}
                </p>
                <p className="mt-0.5 text-sm leading-[18px] text-grey-600">{step.note}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <ActionButton
        variant="primary"
        size="lg"
        className="mt-6 w-full"
        onClick={hasPermit ? onScreen : onGuide}
      >
        {screenLabel}
        <ArrowRight className="size-4" aria-hidden />
      </ActionButton>
      {hasPermit ? (
        <p className="mt-3 flex items-start gap-2 text-xs leading-4 text-grey-600">
          <Info className="size-4 shrink-0 text-purple-600" aria-hidden />
          <span>Screening checks your files. It doesn’t submit. You apply in OneCalendar.</span>
        </p>
      ) : null}
    </div>
  );

  return (
    <section className="grid items-start gap-6 pb-8 desktop:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-6 desktop:col-span-8">
        <header className="rounded-[var(--radius-md)] border border-grey-100 bg-white px-5 py-6 tablet:px-8">
          <span
            className={cn(
              "inline-flex h-[30px] w-fit items-center rounded-full px-3 text-sm leading-[18px] font-bold",
              hasPermit ? "bg-purple-200 text-purple-700" : "bg-grey-100 text-grey-700",
            )}
          >
            {outcome === "extension"
              ? "Extension of Time"
              : outcome === "reinstatement"
                ? "Reinstatement"
                : outcome === "additional"
                  ? "Additional Works"
                  : hasPermit
                    ? "Permit Required"
                    : "No Permit Required"}
          </span>
          <h2 className="mt-3 text-2xl leading-[30px] font-bold text-black">{title}</h2>
          <p className="mt-2 text-base leading-6 text-grey-700">{lead}</p>
          {facts.length > 0 ? (
            <div className="mt-6 border-t border-grey-100 pt-4">
              <p className="text-xs leading-4 font-bold text-grey-600">Based on your answers</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {facts.map((fact) => (
                  <li
                    key={fact}
                    className="rounded-full border border-grey-100 bg-white px-3 py-1 text-sm leading-[18px] text-black"
                  >
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </header>

        <div className="flex flex-col gap-6 desktop:hidden">
          {verdict}
        </div>

        {permitCard}
        {checksPanel ? (
          <ConfirmCard id="v53-checks" title="Checks" count={checkCount("check", "checks")} icon={ClipboardList}>
            {checksPanel}
          </ConfirmCard>
        ) : null}
        {shownTopics.length > 0 ? (
          <ConfirmCard
            id="v53-obligations"
            title="Guidelines"
            count={obligationRows ? countLabel(obligationCount, "guideline", "guidelines") : "Loading"}
            icon={BookOpen}
          >
            <V53ObligationsBody groups={obligationGroups} rows={obligationRows} summaries={summaries} />
          </ConfirmCard>
        ) : null}
        {nextSteps}

        <div className="desktop:hidden">{progress}</div>
      </div>

      <aside className="hidden flex-col gap-4 desktop:sticky desktop:top-6 desktop:order-first desktop:col-span-4 desktop:flex">
        {verdict}
        {progress}
      </aside>
    </section>
  );
}
