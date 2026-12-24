import { useEffect, useId, useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { TempoModal } from "@/components/dls/SheetFrame";
import { cn } from "@/lib/utils";
import {
  loadV53Obligations,
  type V53MatchedTopic,
  type V53Obligation,
  type V53Summary,
  type V53Topic,
  type V53TopicGroups,
  V53_PHASES,
  V53_SCOPE_KINDS,
  V53_TOPIC_SCOPE,
  v53TopicPhase,
} from "@/lib/process-v53-obligations";

export function useV53Obligations() {
  const [rows, setRows] = useState<V53Obligation[] | null>(null);
  useEffect(() => {
    let live = true;
    void loadV53Obligations().then((data) => {
      if (live) setRows(data);
    });
    return () => {
      live = false;
    };
  }, []);
  return rows;
}

export function v53ObligationCount(rows: V53Obligation[] | null, topics: V53Topic[], summaries: V53Summary[]) {
  if (!rows) return 0;
  const ids = new Set(topics.map((topic) => topic.id));
  return [...rows, ...summaries].filter((row) => ids.has(row.topic)).length;
}

function byTopic(rows: V53Obligation[] | null) {
  const map = new Map<string, V53Obligation[]>();
  for (const row of rows ?? []) {
    const list = map.get(row.topic) ?? [];
    list.push(row);
    map.set(row.topic, list);
  }
  return map;
}

function TopicRow({
  topic,
  count,
  because,
  when,
  plain = 0,
  onOpen,
}: {
  topic: V53Topic;
  count: number;
  because?: string;
  /** The "If…" line for a section that may apply. */
  when?: string;
  /** Plain-words guidelines that lead this topic. */
  plain?: number;
  onOpen: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full min-w-0 items-center gap-3 px-4 py-3 text-left hover:bg-grey-50 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--color-purple-600)]"
      >
        <span className="min-w-0 flex-1">
          {when ? <span className="mb-1 block text-xs leading-4 text-grey-600">{when}</span> : null}
          <span className="block text-sm leading-[18px] font-bold text-black">{topic.title}</span>
          {because ? (
            <span className="mt-1 block text-xs leading-4 text-purple-700">Because: {because}</span>
          ) : null}
          <span className="mt-1 block text-xs leading-4 text-grey-500">
            {topic.source}
            {plain > 0 ? <span className="font-bold text-purple-700"> · {plain} in plain words</span> : null}
          </span>
        </span>
        <span className="shrink-0 text-sm leading-[18px] font-bold tabular-nums text-grey-600">{count}</span>
        <ChevronRight className="size-4 shrink-0 text-grey-500" aria-hidden />
      </button>
    </li>
  );
}

function ListHeader({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-baseline justify-between gap-4 bg-grey-50 px-4 py-2">
      <h5 className="text-xs leading-4 font-bold text-grey-700">{title}</h5>
      <span className="text-xs leading-4 tabular-nums text-grey-600">
        {count} {count === 1 ? "topic" : "topics"}
      </span>
    </div>
  );
}

export function V53ObligationsBody({
  groups,
  rows,
  summaries,
}: {
  groups: V53TopicGroups;
  rows: V53Obligation[] | null;
  summaries: V53Summary[];
}) {
  const [open, setOpen] = useState<V53Topic | null>(null);
  const [showOther, setShowOther] = useState(false);
  const [tab, setTab] = useState("");
  const counts = useMemo(() => byTopic(rows), [rows]);
  const plainFor = (topic: V53Topic) => summaries.filter((summary) => summary.topic === topic.id);
  const count = (topic: V53Topic) => (counts.get(topic.id)?.length ?? 0) + plainFor(topic).length;

  if (!rows) {
    return <p className="px-5 py-4 text-sm leading-[18px] text-grey-600 tablet:px-8">Loading guidelines…</p>;
  }

  const listed = (topics: (V53Topic | V53MatchedTopic)[]) => topics.filter((topic) => count(topic) > 0);
  const list = (topics: (V53Topic | V53MatchedTopic)[], scoped = false) => (
    <ul className="divide-y divide-grey-100">
      {topics.map((topic) => (
        <TopicRow
          key={topic.id}
          topic={topic}
          count={count(topic)}
          because={"because" in topic ? topic.because : undefined}
          when={scoped ? V53_TOPIC_SCOPE[topic.id]?.when : undefined}
          plain={plainFor(topic).length}
          onOpen={() => setOpen(topic)}
        />
      ))}
    </ul>
  );
  const maybe = listed(groups.other);
  const maybeTotal = maybe.reduce((sum, topic) => sum + count(topic), 0);
  const maybeKinds = V53_SCOPE_KINDS.map((kind) => ({
    ...kind,
    topics: maybe.filter((topic) => (V53_TOPIC_SCOPE[topic.id]?.kind ?? "building") === kind.id),
  })).filter((kind) => kind.topics.length > 0);

  const phases = V53_PHASES.map((phase) => {
    const every = listed(groups.every).filter((topic) => v53TopicPhase(topic.id) === phase.id);
    const works = listed(groups.answers).filter((topic) => v53TopicPhase(topic.id) === phase.id);
    return { ...phase, every, works, total: [...every, ...works].reduce((sum, topic) => sum + count(topic), 0) };
  }).filter((phase) => phase.every.length + phase.works.length > 0);
  const current = phases.find((phase) => phase.id === tab) ?? phases[0];

  return (
    <div className="flex flex-col gap-8 px-5 py-4 tablet:px-8">
      {current ? (
        <section>
          <h4 className="text-sm leading-[18px] font-bold text-black">Applies to your project</h4>
          <p className="mt-1 text-xs leading-4 text-grey-600">Sorted by when in the job you'll need them.</p>
          <div role="tablist" aria-label="Renovation phase" className="mt-4 flex gap-6 overflow-x-auto border-b border-grey-100">
            {phases.map((phase) => {
              const on = phase.id === current.id;
              return (
                <button
                  key={phase.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setTab(phase.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 pb-2.5 text-sm leading-[18px] font-bold focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]",
                    on ? "-mb-px border-b-2 border-purple-600 text-black" : "text-grey-400 hover:text-grey-700",
                  )}
                >
                  {phase.title}
                  <span className="tabular-nums text-grey-400">{phase.total}</span>
                </button>
              );
            })}
          </div>
          <div
            role="tabpanel"
            aria-label={current.title}
            className="mt-4 overflow-hidden rounded-[var(--radius-sm)] border border-grey-100"
          >
            {current.works.length > 0 ? (
              <>
                <ListHeader title="From your answers" count={current.works.length} />
                {list(current.works)}
              </>
            ) : null}
            {current.every.length > 0 ? (
              <>
                <ListHeader title="Every project" count={current.every.length} />
                {list(current.every)}
              </>
            ) : null}
          </div>
        </section>
      ) : null}
      {maybe.length > 0 ? (
        <section className="border-t border-grey-100 pt-6">
          <div className="flex items-baseline justify-between gap-4">
            <h4 className="text-sm leading-[18px] font-bold text-black">May apply to your project</h4>
            <span className="shrink-0 text-sm leading-[18px] font-bold tabular-nums text-grey-600">{maybeTotal}</span>
          </div>
          <p className="mt-1 text-xs leading-4 text-grey-600">
            Your answers didn't pick these sections. Each one applies only if your works include what's named.
          </p>
          {showOther ? (
            <div className="mt-4 flex flex-col gap-4">
              {maybeKinds.map((kind) => (
                <div key={kind.id}>
                  <h5 className="text-xs leading-4 font-bold text-grey-700">{kind.title}</h5>
                  <div className="mt-2 overflow-hidden rounded-[var(--radius-sm)] border border-dashed border-grey-200">
                    {list(kind.topics, true)}
                  </div>
                </div>
              ))}
              <p className="text-xs leading-4 text-grey-500">
                Draft: the "If…" lines summarise each section's scope and are still to be confirmed.
              </p>
            </div>
          ) : null}
          <button
            type="button"
            aria-expanded={showOther}
            onClick={() => setShowOther((value) => !value)}
            className="mt-3 text-sm leading-[18px] font-bold text-purple-600 hover:text-purple-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
          >
            {showOther ? "Hide These Topics" : `Show ${maybe.length} Topics`}
          </button>
        </section>
      ) : null}
      {open ? (
        <TopicDialog
          topic={open}
          rows={counts.get(open.id) ?? []}
          summaries={plainFor(open)}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </div>
  );
}

export function TopicGuidelinesBody({
  rows,
  summaries,
  citeDoc,
  v37Rows,
}: {
  rows: V53Obligation[];
  summaries: V53Summary[];
  /** v55: name the source document on each guideline's citation line. */
  citeDoc?: boolean;
  /** v55: guideline text and "Applies to" lines follow the v37 results rows. */
  v37Rows?: boolean;
}) {
  const sourceName = rows[0]?.doc === "Kit" ? "Tenant-Contractor Kit" : "Renovation Requirements";
  return (
    <>
      {summaries.length > 0 ? (
        <section className="rounded-[var(--radius-md)] bg-purple-50 px-4 py-4">
          <h3 className="text-sm leading-[18px] font-bold text-black">In plain words</h3>
          <ul className="mt-2 flex flex-col divide-y divide-purple-100">
            {summaries.map((item) => (
              <li key={item.id} className="py-3 last:pb-0">
                <p className="text-xs leading-4 font-bold text-purple-700">{item.phase}</p>
                <p className={v37Rows ? "mt-1 text-sm leading-[18px] text-black" : "mt-1 text-sm leading-5 text-black"}>
                  {item.title.endsWith("…") && item.body ? item.body : item.title}
                </p>
                {item.body && !item.title.endsWith("…") ? (
                  <p className={v37Rows ? "mt-1 text-sm leading-[18px] text-grey-700" : "mt-1 text-sm leading-5 text-grey-700"}>{item.body}</p>
                ) : null}
                <p className="mt-1 text-xs leading-4 text-grey-500">{item.cite}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {rows.length > 0 ? (
        <section>
          <h3 className="text-sm leading-[18px] font-bold text-black">Full wording from the {sourceName}</h3>
          <ol className="mt-2 flex flex-col divide-y divide-grey-100">
            {rows.map((row) => (
              <li key={row.id} className="py-4">
                <p className={v37Rows ? "text-sm leading-[18px] text-black" : "text-sm leading-5 text-black"}>{row.text}</p>
                <p className={cn("mt-2 text-xs leading-4", v37Rows ? "text-grey-700" : "text-grey-600")}>
                  <span className="font-bold text-grey-700">Applies to:</span> {row.who}
                </p>
                <p className="mt-1 text-xs leading-4 text-grey-500">
                  {citeDoc ? `${row.doc === "Kit" ? "Tenant-Contractor Kit" : "Renovation Requirements"}, ` : null}
                  {row.cite}
                </p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </>
  );
}

export function TopicDialog({
  topic,
  rows,
  summaries,
  onClose,
  citeDoc,
  v37Rows,
}: {
  topic: V53Topic;
  rows: V53Obligation[];
  summaries: V53Summary[];
  onClose: () => void;
  /** v55: name the source document on each guideline's citation line. */
  citeDoc?: boolean;
  /** v55: guideline text and "Applies to" lines follow the v37 results rows. */
  v37Rows?: boolean;
}) {
  const titleId = useId();
  const total = rows.length + summaries.length;
  return (
    <TempoModal
      onClose={onClose}
      titleId={titleId}
      title={topic.title}
      subtitle={`${topic.source} · ${total} ${total === 1 ? "guideline" : "guidelines"}`}
    >
      <TopicGuidelinesBody rows={rows} summaries={summaries} citeDoc={citeDoc} v37Rows={v37Rows} />
    </TempoModal>
  );
}
