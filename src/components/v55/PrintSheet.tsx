import { useEffect, useId, useMemo } from "react";
import { createPortal } from "react-dom";
import { ActionButton, ActionButtonIcon } from "@/components/dls/ActionButton";
import { SheetFrame } from "@/components/dls/SheetFrame";
import { useV53Obligations } from "@/components/v53/Obligations";
import closeIcon from "@/assets/figma/x-close.svg";
import type { Role } from "@/lib/app-state";
import type { QuizState } from "@/lib/process-planned-works-quiz";
import { v37DocumentScreen } from "@/lib/process-v28-document-row";
import { v54CheckBecause } from "@/lib/process-v54";
import type { V53Check } from "@/lib/process-v53-checks";
import {
  V53_TOPIC_SCOPE,
  v53ObligationTopics,
  type V53Obligation,
  type V53Topic,
} from "@/lib/process-v53-obligations";
import {
  V55_CHECK_PEOPLE,
  V55_CHECK_POINTS,
  V55_CHECK_WHY,
  V55_WORK_GROUPS,
} from "@/lib/process-v55-checks";
import type { Unit } from "@/lib/tenancy-data";
import type { V35DocSummary } from "@/lib/process-v28-screener";

type GuideTopic = V53Topic & { because?: string; when?: string };

function needRows(summary: V35DocSummary | null, fallback: string[]) {
  const needs =
    summary && summary.fileCount > 0
      ? [
          ...summary.once.map((need) => ({ ...need, kind: "all" as const })),
          ...summary.each.map((need) => ({ ...need, kind: "each" as const })),
          ...summary.other.map((need) => ({ ...need, kind: "one" as const })),
        ]
      : [];
  if (needs.length === 0) {
    return fallback.map((name) => ({ key: name, name, lead: null as string | null, chip: null as string | null }));
  }
  return needs.map((need) => ({
    key: `${need.kind}-${need.name}`,
    name: need.name,
    lead:
      need.kind === "all" && need.permits.length > 1
        ? `Used by ${
            need.permits.length === 2
              ? need.permits.join(" and ")
              : `${need.permits.slice(0, -1).join(", ")} and ${need.permits[need.permits.length - 1]}`
          }`
        : need.kind === "one"
          ? need.permits[0] ?? null
          : null,
    chip: need.kind === "all" ? "One for All Permits" : need.kind === "each" ? "One per Permit" : null,
  }));
}

function workGroups(topics: GuideTopic[]) {
  const byId = new Map(topics.map((topic) => [topic.id, topic]));
  const placed = new Set(V55_WORK_GROUPS.flatMap((group) => group.topics));
  const groups = V55_WORK_GROUPS.map((group) => ({
    title: group.title,
    topics: group.topics.flatMap((id) => byId.get(id) ?? []),
  }));
  const rest = topics.filter((topic) => !placed.has(topic.id));
  return [...groups, { title: "Other sections", topics: rest }].filter((group) => group.topics.length > 0);
}

function sourceName(doc: V53Obligation["doc"]) {
  return doc === "Kit" ? "Tenant-Contractor Kit" : "Renovation Requirements";
}

function checkLead(check: V53Check) {
  return check.ifApplies
    ? `Required ${check.ifApplies.replace(/^If\s+/i, "if ")}`
    : `Required because your answers include ${v54CheckBecause(check)}`;
}

export function V55PrintSheet({
  projectTitle,
  unitLine,
  hasPermit,
  permits,
  docSummary,
  documents,
  checks,
  quiz,
  unit,
  guidePermits,
  guidelineCount,
  role,
  canWrite,
  onClose,
}: {
  projectTitle: string;
  unitLine: string;
  hasPermit: boolean;
  permits: string[];
  docSummary: V35DocSummary | null;
  documents: string[];
  checks: V53Check[];
  quiz: QuizState;
  unit: Unit;
  guidePermits: string[];
  guidelineCount: number | null;
  role: Role;
  canWrite: boolean;
  onClose: () => void;
}) {
  const titleId = useId();
  const rows = useV53Obligations();
  const docs = needRows(docSummary, documents);
  const groups = useMemo(() => v53ObligationTopics(quiz, unit, guidePermits), [quiz, unit, guidePermits]);
  const byTopic = useMemo(() => {
    const map = new Map<string, V53Obligation[]>();
    for (const row of rows ?? []) map.set(row.topic, [...(map.get(row.topic) ?? []), row]);
    return map;
  }, [rows]);
  const listed = <T extends V53Topic>(topics: T[]) =>
    topics.filter((topic) => (byTopic.get(topic.id)?.length ?? 0) > 0);
  const answers = listed(groups.answers);
  const every = listed(groups.every);
  const maybe: GuideTopic[] = listed(groups.other).map((topic) => ({
    ...topic,
    when: V53_TOPIC_SCOPE[topic.id]?.when,
  }));
  const applies = workGroups([...answers, ...every]);
  const maybeGroups = workGroups(maybe);
  const packLead = canWrite
    ? "Submit these in OneCalendar when you apply. Screening only checks the files."
    : role === "tenant"
      ? "Your contractor submits these in OneCalendar. You can view the files."
      : "The contractor submits these in OneCalendar. Review the files here.";

  useEffect(() => {
    document.body.setAttribute("data-v55-print-open", "");
    return () => document.body.removeAttribute("data-v55-print-open");
  }, []);

  const guidelineBlock = (title: string, lead: string | null, topics: GuideTopic[]) => (
    <section key={title} className="mt-6 break-inside-avoid">
      <h3 className="text-base leading-5 font-bold text-black">{title}</h3>
      {lead ? <p className="mt-1 text-sm leading-[18px] text-grey-700">{lead}</p> : null}
      {topics.map((topic) => {
        const topicRows = byTopic.get(topic.id) ?? [];
        return (
          <div key={topic.id} className="mt-4">
            <h4 className="text-sm leading-[18px] font-bold text-black">{topic.title}</h4>
            <p className="mt-1 text-xs leading-4 text-grey-700">
              {topic.because
                ? `Applies because of your answer: ${topic.because}`
                : topic.when ?? topic.source}
              {` · ${topicRows.length} ${topicRows.length === 1 ? "guideline" : "guidelines"}`}
            </p>
            <ol className="mt-2 flex flex-col gap-3">
              {topicRows.map((row, index) => (
                <li key={row.id} className="break-inside-avoid">
                  <p className="text-sm leading-[18px] text-black">
                    <span className="mr-1.5 tabular-nums text-grey-500">{index + 1}.</span>
                    {row.text}
                  </p>
                  <p className="mt-1 text-xs leading-4 text-grey-700">
                    <span className="font-bold">Applies to:</span> {row.who}
                  </p>
                  <p className="mt-1 text-xs leading-4 text-grey-500">
                    {sourceName(row.doc)}, {row.cite}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        );
      })}
    </section>
  );

  return createPortal(
    <div data-v55-print-root="">
      <SheetFrame onClose={onClose} closeLabel="Close print preview" titleId={titleId} fill wide>
        <header className="flex shrink-0 items-start gap-4 border-b border-grey-100 px-6 py-4 tablet:px-8">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-[20px] leading-7 font-bold text-black">
              Print preview
            </h2>
            <p className="mt-1 text-sm leading-[18px] text-grey-700">
              The full results for this project, including every guideline and its source.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] hover:bg-grey-50 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] print:hidden"
          >
            <ActionButtonIcon src={closeIcon} className="size-5" />
          </button>
        </header>
        <div data-v55-print-sheet="" className="min-h-0 flex-1 overflow-y-auto px-6 py-6 tablet:px-8">
          <p className="text-sm leading-[18px] text-grey-700">{unitLine}</p>
          <h1 className="mt-1 text-[28px] leading-9 font-bold text-black">{projectTitle}</h1>
          <p className="mt-3 text-xl leading-[26px] font-bold text-black">
            {hasPermit
              ? `This Project Needs ${
                  permits.length === 0 ? "a Permit" : permits.length === 1 ? "1 Permit" : `${permits.length} Permits`
                }${checks.length > 0 ? ` and ${checks.length} ${checks.length === 1 ? "Check" : "Checks"}` : ""}${
                  guidelineCount
                    ? `, with ${guidelineCount} ${guidelineCount === 1 ? "Guideline" : "Guidelines"} to Refer To`
                    : ""
                }`
              : checks.length > 0
                ? "Proceed Once the CAG Checks Are Complete"
                : "You May Proceed with These Works."}
          </p>
          {hasPermit ? (
            <p className="mt-3 text-sm leading-[18px] text-grey-700">
              This is a preliminary screening only and <span className="font-bold">not submission</span>. Your
              application is still subject to approval in OneCalendar.
            </p>
          ) : null}

          {hasPermit && permits.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-base leading-5 font-bold text-black">Permits to Apply · {permits.length}</h2>
              <p className="mt-1 text-sm leading-[18px] text-grey-700">{packLead}</p>
              <ol className="mt-3 flex flex-col gap-2">
                {permits.map((permit, index) => (
                  <li key={permit} className="text-sm leading-[18px] font-bold text-black">
                    <span className="mr-1.5 font-normal tabular-nums text-grey-500">{index + 1}.</span>
                    {permit}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {hasPermit && docs.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-base leading-5 font-bold text-black">Documents to Prepare · {docs.length}</h2>
              <ol className="mt-3 flex flex-col gap-4">
                {docs.map((doc, index) => {
                  const screen = v37DocumentScreen(doc.name);
                  return (
                    <li key={doc.key} className="break-inside-avoid">
                      <p className="text-sm leading-[18px] font-bold text-black">
                        <span className="mr-1.5 font-normal tabular-nums text-grey-500">{index + 1}.</span>
                        {doc.name}
                      </p>
                      {doc.lead ? <p className="mt-1 text-xs leading-4 text-grey-700">{doc.lead}</p> : null}
                      {doc.chip ? <p className="mt-1 text-xs leading-4 text-grey-700">{doc.chip}</p> : null}
                      <ul className="mt-1.5 flex flex-col gap-1">
                        {screen.requirements.map((line) => (
                          <li key={line} className="text-xs leading-4 text-grey-700">
                            {line}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-1 text-xs leading-4 text-grey-500">Formats: {screen.formats}</p>
                    </li>
                  );
                })}
              </ol>
            </section>
          ) : null}

          {checks.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-base leading-5 font-bold text-black">Checks · {checks.length}</h2>
              <p className="mt-1 text-sm leading-[18px] text-grey-700">
                You still need to do these. Screening does not cover them.
              </p>
              <ol className="mt-3 flex flex-col gap-4">
                {checks.map((check, index) => (
                  <li key={check.id} className="break-inside-avoid">
                    <p className="text-sm leading-[18px] font-bold text-black">
                      <span className="mr-1.5 font-normal tabular-nums text-grey-500">{index + 1}.</span>
                      {check.title}
                    </p>
                    <p className="mt-1 text-xs leading-4 text-grey-700">{checkLead(check)}</p>
                    {V55_CHECK_WHY[check.id] ? (
                      <p className="mt-1 text-xs leading-4 text-grey-700">{V55_CHECK_WHY[check.id]}</p>
                    ) : null}
                    <p className="mt-1 text-xs leading-4 text-grey-700">
                      People involved: {V55_CHECK_PEOPLE[check.id] ?? check.people}
                    </p>
                    <ul className="mt-1.5 flex flex-col gap-1">
                      {(V55_CHECK_POINTS[check.id] ?? check.points).map((line) => (
                        <li key={line} className="text-sm leading-[18px] text-black">
                          {line}
                        </li>
                      ))}
                    </ul>
                    {check.documents ? (
                      <p className="mt-1 text-xs leading-4 text-grey-500">Documents: {check.documents}</p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <section className="mt-8">
            <h2 className="text-base leading-5 font-bold text-black">
              Guidelines{guidelineCount != null ? ` · ${guidelineCount}` : ""}
            </h2>
            <p className="mt-1 text-sm leading-[18px] text-grey-700">
              From the Renovation Requirements and Tenant-Contractor Kit, grouped by type of work. Each line keeps
              the source wording and the section it comes from.
            </p>
            {rows ? (
              <>
                {applies.map((group) => guidelineBlock(group.title, null, group.topics))}
                {maybeGroups.length > 0 ? (
                  <div className="mt-8">
                    <h3 className="text-base leading-5 font-bold text-black">May Apply</h3>
                    <p className="mt-1 text-sm leading-[18px] text-grey-700">
                      Only if your works include what each line names.
                    </p>
                    {maybeGroups.map((group) =>
                      guidelineBlock(`${group.title} · May Apply`, "Only if your works include what each line names", group.topics),
                    )}
                  </div>
                ) : null}
              </>
            ) : (
              <p className="mt-3 text-sm leading-[18px] text-grey-600">Loading guidelines…</p>
            )}
          </section>
        </div>
        <div className="flex shrink-0 justify-end border-t border-grey-100 px-6 py-4 print:hidden tablet:px-8">
          <ActionButton variant="primary" size="lg" className="w-full tablet:w-auto" onClick={() => window.print()} disabled={!rows}>
            Print
          </ActionButton>
        </div>
      </SheetFrame>
    </div>,
    document.body,
  );
}
