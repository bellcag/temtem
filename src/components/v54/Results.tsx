import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { ActionButton, ActionButtonIcon } from "@/components/dls/ActionButton";
import { TempoModal } from "@/components/dls/SheetFrame";
import { V54Journey, type V54Stage } from "@/components/v54/Journey";
import { SamplesModal } from "@/pages/WorksV28Screener";
import type { Role } from "@/lib/app-state";
import { v37DocumentScreen } from "@/lib/process-v28-document-row";
import { V53_PACK_NAME } from "@/lib/process-v28-screener";
import { v53Checks, type V53Check } from "@/lib/process-v53-checks";
import { v53Documents, v53Outcome, type V53Doc } from "@/lib/process-v53-documents";
import {
  loadV53Obligations,
  v53ObligationTopics,
  v53TopicPhase,
  type V53Obligation,
  type V53Phase,
  type V53Topic,
} from "@/lib/process-v53-obligations";
import {
  v54ApprovalsNote,
  v54CheckBecause,
  v54CheckPhase,
  v54Groups,
  v54HotworkPermit,
  v54Involves,
  v54IssueDocs,
  v54ResultsCopy,
  v54ScreenSnapshot,
  v54Status,
  v54UploadedCount,
  V54_CHECK_PHASES,
} from "@/lib/process-v54";
import type { QuizState } from "@/lib/process-planned-works-quiz";
import type { Unit } from "@/lib/tenancy-data";
import type { V26ChecklistDoc } from "@/lib/process-v26-works";
import { cn } from "@/lib/utils";
import arrowRight from "@/assets/figma/arrow-right.svg";
import caretDown from "@/assets/figma/caret-down.svg";
import caretUp from "@/assets/figma/caret-up.svg";
import checkIcon from "@/assets/figma/check.svg";
import closeIcon from "@/assets/figma/x-close.svg";
import editIcon from "@/assets/figma/edit.svg";
import fileIcon from "@/assets/figma/file.svg";
import printIcon from "@/assets/figma/documents.svg";
import sampleIcon from "@/assets/figma/documents-sample.svg";
import calendarIcon from "@/assets/figma/calendar.svg";
import personIcon from "@/assets/figma/single-profile.svg";

function countLabel(count: number, one: string, many: string) {
  return count === 1 ? `1 ${one}` : `${count} ${many}`;
}

const GUIDELINE_PHASES: { id: V53Phase; title: string; note: string }[] = [
  { id: "before", title: "Before you start", note: "Set these up before any work begins" },
  { id: "during", title: "While working", note: "Keep to these for as long as the job runs" },
  { id: "after", title: "When you finish", note: "Close out the work safely" },
];

const CHECK_NOTES: Record<"before" | "during" | "opening", string> = {
  before: "Arrange these before any work begins",
  during: "Keep these on track while works run",
  opening: "Get these signed off before you open",
};

const HOTWORK_PLAN = [
  {
    text: "Get a work-at-height, lifting or confined-space permit before work.",
    cite: "clause 1172",
  },
  {
    text: "Display the fire patroller’s certificate with your hot-work permit.",
    cite: "clause 903",
  },
  {
    text: "No hot work within 3 m of an air-return duct, unless special arrangements are made.",
    cite: "clause 886",
  },
];

function sampleRow(doc: V53Doc): V26ChecklistDoc {
  return {
    permitName: V53_PACK_NAME,
    doc: { name: doc.name, need: doc.group === "maybe" ? "rr-if-applies" : "required", supplier: "contractor", sources: [] },
    need: doc.group === "maybe" ? "If applicable" : "Required",
    who: doc.because,
  };
}

function Glyph({ src, className }: { src: string; className?: string }) {
  return <ActionButtonIcon src={src} className={className} />;
}

function unitLine(unit: Unit) {
  const terminal = unit.terminal === "Jewel" ? "Jewel" : `Terminal ${unit.terminal.replace(/^T/, "")}`;
  return `Unit ${unit.unitNo}, ${terminal} · ${unit.tenancyType}`;
}

function topicForPermit(permit: string, topics: V53Topic[]) {
  const name = permit.toLowerCase();
  const rules: [RegExp, string][] = [
    [/hot/, "rr-hot-work"],
    [/architect/, "rr-4.1"],
    [/structur|hack|cor/, "rr-4.3"],
    [/electric/, "rr-5.1"],
    [/air.?cond|acmv|hvac/, "rr-5.2"],
    [/ventilat/, "rr-5.3"],
    [/fire|isolat|sprinkl/, "rr-5.4"],
    [/gas|lpg/, "rr-5.5"],
    [/grease/, "rr-5.6"],
    [/auto.?door/, "rr-5.7"],
    [/pa\b|sound/, "rr-5.8"],
    [/data|telecom|cabl/, "rr-5.10"],
    [/wifi|wi-fi|wireless/, "rr-5.12"],
    [/plumb|water/, "rr-6.9"],
    [/hoard/, "rr-8"],
    [/skytrain/, "rr-5.15"],
    [/bim/, "rr-3.7"],
    [/cctv/, "rr-5.14"],
  ];
  for (const [pattern, id] of rules) {
    if (pattern.test(name) && topics.some((topic) => topic.id === id)) return id;
  }
  return "";
}

function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  el.classList.add("v54-flash");
  window.setTimeout(() => el.classList.remove("v54-flash"), 1300);
}

export function V54QuestionnaireResults({
  hasPermit,
  permits,
  canWrite,
  role,
  unit,
  quiz,
  workId,
  onScreen,
  onApplyPage,
  onEdit,
}: {
  hasPermit: boolean;
  permits: string[];
  canWrite: boolean;
  role: Role;
  unit: Unit;
  quiz: QuizState;
  workId: string;
  onScreen: () => void;
  onApplyPage: () => void;
  onEdit?: () => void;
}) {
  const docs = hasPermit ? v53Documents(quiz, unit) : [];
  const checks = v53Checks(quiz, unit, role, true);
  const outcome = hasPermit ? v53Outcome(quiz) : "none";
  const snap = v54ScreenSnapshot(unit.id, workId);
  const status = v54Status(docs, snap.attachments, snap.skipped, snap.screen);
  const uploaded = v54UploadedCount(docs, snap.attachments, snap.skipped);
  const issues = status === "issues" ? v54IssueDocs(docs, snap.attachments, snap.skipped) : [];
  const copy = v54ResultsCopy({
    status,
    permitCount: permits.length,
    docCount: docs.length,
    uploaded,
    skipped: snap.skipped.length,
    issueCount: issues.length,
    canWrite,
  });
  const [obligations, setObligations] = useState<V53Obligation[] | null>(null);
  const [printOpen, setPrintOpen] = useState(false);
  const [bannerOn, setBannerOn] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    void loadV53Obligations().then((rows) => {
      if (live) setObligations(rows);
    });
    return () => {
      live = false;
    };
  }, []);
  const topics = useMemo(() => v53ObligationTopics(quiz, unit, permits), [quiz, unit, permits]);
  const topicList = [...topics.every, ...topics.answers];
  const guidelineCount = obligations
    ? obligations.filter((row) => topicList.some((topic) => topic.id === row.topic)).length
    : 0;
  const openPermit = permits.find((permit) => v54HotworkPermit(permit)) ?? permits[0] ?? "";
  const startChip = topicForPermit(openPermit, topicList);

  useEffect(() => {
    if (!hasPermit) {
      setBannerOn(false);
      return;
    }
    const hero = heroRef.current;
    const footer = footerRef.current;
    if (!hero || !footer) return;
    const root = hero.closest("main");
    let heroOut = false;
    let footerIn = true;
    const sync = () => setBannerOn(heroOut && !footerIn);
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === hero) heroOut = !entry.isIntersecting;
          if (entry.target === footer) footerIn = entry.isIntersecting;
        }
        sync();
      },
      { root, threshold: 0 },
    );
    io.observe(hero);
    io.observe(footer);
    return () => io.disconnect();
  }, [hasPermit, status]);

  const go = (stage: V54Stage) => {
    if (stage === "results") return;
    if (stage === "screen") onScreen();
    else onApplyPage();
  };

  const lead = !hasPermit
    ? checks.length > 0
      ? `You don’t need a Permit To Work for these works. There ${checks.length === 1 ? "is just 1 thing" : `are just ${checks.length} things`} to arrange, listed below.`
      : "You don’t need a Permit To Work for these works."
    : copy.lead;

  const runPrimary = status === "pass" ? onApplyPage : onScreen;

  return (
    <section className="flex flex-col gap-6 pb-32">
      <style>{`
        .v54-flash { animation: v54-flash 1.2s; }
        @keyframes v54-flash { 0% { box-shadow: 0 0 0 3px var(--color-purple-200); } 100% { box-shadow: 0 0 0 0 transparent; } }
      `}</style>
      <header ref={heroRef} className="rounded-[var(--radius-2xl)] border border-grey-100 bg-white px-5 py-6 tablet:px-8 tablet:py-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={cn(
                  "inline-flex h-[30px] items-center gap-1 rounded-[6px] px-3 text-sm leading-[18px] font-bold",
                  hasPermit ? "bg-warning-200 text-warning-600" : "bg-info-bg text-[#254687]",
                )}
              >
                <span className="size-1.5 rounded-full bg-current" />
                {hasPermit ? "Permit required" : "No permit required"}
              </span>
              <span className="text-sm leading-[18px] text-grey-700">{unitLine(unit)}</span>
            </div>
            <h2 className="mt-3 text-[28px] leading-9 font-bold text-black">
              {hasPermit ? "Permit To Work (Tenancy Work) Required" : "Permit To Work (Tenancy Work) Not Required"}
            </h2>
            <p className="mt-2 text-base leading-6 text-grey-700">{lead}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ActionButton variant="tertiary" size="md" iconStart={<Glyph src={printIcon} />} onClick={() => setPrintOpen(true)}>
              Print All
            </ActionButton>
            {onEdit ? (
              <ActionButton variant="secondaryColored" size="md" iconStart={<Glyph src={editIcon} />} onClick={onEdit}>
                Edit Answers
              </ActionButton>
            ) : null}
          </div>
        </div>

        {hasPermit ? (
          <>
            <V54Journey
              className="mt-8 mb-4"
              current="results"
              screenNote={copy.screenNote}
              applyNote={copy.applyNote}
              passed={status === "pass"}
              onGo={go}
            />
            <div className="border-t border-grey-100 pt-4">
              <p className="mb-3 text-[13px] leading-[18px] font-bold text-grey-600">On this page</p>
              <div className="grid gap-4 tablet:grid-cols-3">
                <SummaryTile
                  icon={fileIcon}
                  well="bg-purple-100 text-purple-600"
                  value={countLabel(permits.length, "sub-permit", "sub-permits")}
                  note={copy.tileNote}
                  tone={copy.tileTone}
                  issueCount={issues.length}
                  action="Go to sub-permits"
                  onClick={() => jumpTo("v54-permits")}
                />
                <SummaryTile
                  icon={checkIcon}
                  well="bg-success-100 text-success-800"
                  value={countLabel(checks.length, "approval to arrange", "approvals to arrange")}
                  note={v54ApprovalsNote(checks)}
                  action="Go to submissions"
                  onClick={() => jumpTo("v54-checks")}
                />
                <SummaryTile
                  icon={fileIcon}
                  well="bg-warning-100 text-warning-800"
                  value={countLabel(guidelineCount, "guideline", "guidelines")}
                  note="To follow on site"
                  action="Go to guidelines"
                  onClick={() => jumpTo("v54-guidelines")}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="mt-6 border-t border-grey-100 pt-4">
            <p className="mb-3 text-[13px] leading-[18px] font-bold text-grey-600">What’s next</p>
            <div className="flex flex-col gap-3 rounded-[var(--radius-xl)] border border-grey-100 bg-white px-4 py-3 tablet:flex-row tablet:items-center">
              <span className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-md)] bg-success-100 text-success-800">
                <Glyph src={checkIcon} className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-base leading-[22px] font-bold text-black">
                  Arrange the {countLabel(checks.length, "item", "items")} below
                  {checks.length > 0 && checks.every((check) => v54CheckPhase(check) === "before") ? " before works start" : ""}
                </p>
                <p className="text-[13px] leading-[18px] text-grey-600">
                  {onEdit
                    ? "Nothing to submit in OneCalendar. If your works change, edit your answers, because a permit may become required."
                    : "Nothing to submit in OneCalendar."}
                </p>
              </div>
              <ActionButton variant="secondaryColored" size="md" iconEnd={<Glyph src={caretDown} />} onClick={() => jumpTo("v54-checks")}>
                Go to Items
              </ActionButton>
            </div>
          </div>
        )}
      </header>

      {hasPermit ? (
        <PermitsCard
          permits={permits}
          docs={docs}
          copy={copy}
          status={status}
          footerRef={footerRef}
          onPrimary={runPrimary}
        />
      ) : null}

      <ChecksCard checks={checks} hasPermit={hasPermit} role={role} />
      {hasPermit ? (
        <GuidelinesCard topics={topicList} rows={obligations} startChip={startChip} />
      ) : null}
      {outcome === "extension" ? (
        <p className="text-xs leading-4 text-grey-500">Same scope, new dates. Upload the updated Work Schedule, then extend each permit in OneCalendar.</p>
      ) : null}

      {hasPermit ? (
        <div
          className={cn(
            "fixed right-4 bottom-4 left-4 z-40 mx-auto flex max-w-[1088px] items-center gap-3 rounded-[var(--radius-md)] bg-white px-4 py-3 shadow-[0_6px_20px_#12121214] transition-transform duration-200 tablet:gap-6 tablet:px-6 tablet:py-4",
            bannerOn ? "translate-y-0" : "invisible translate-y-[calc(100%+24px)]",
          )}
          aria-hidden={!bannerOn}
        >
          <Glyph src={status === "issues" ? fileIcon : checkIcon} className="mt-0.5 size-6 shrink-0 text-grey-700" />
          <div className="min-w-0 flex-1">
            <p className="text-base leading-5 font-bold text-grey-700 tablet:truncate">{copy.footerTitle}</p>
            <p className="text-sm leading-[18px] text-grey-700 tablet:truncate tablet:text-base tablet:leading-5">{copy.footerNote}</p>
          </div>
          <ActionButton variant="primary" size="md" iconEnd={<Glyph src={arrowRight} />} onClick={runPrimary}>
            {copy.footerAction}
          </ActionButton>
        </div>
      ) : null}

      {printOpen ? (
        <PrintSheet
          unit={unit}
          hasPermit={hasPermit}
          permits={permits}
          docs={docs}
          checks={checks}
          topics={topicList}
          rows={obligations}
          onClose={() => setPrintOpen(false)}
        />
      ) : null}
    </section>
  );
}

function SummaryTile({
  icon,
  well,
  value,
  note,
  tone = "plain",
  issueCount = 0,
  action,
  onClick,
}: {
  icon: string;
  well: string;
  value: string;
  note: string;
  tone?: "plain" | "issues" | "pass";
  issueCount?: number;
  action: string;
  onClick: () => void;
}) {
  const passed = note.includes(" · ");
  const [left, right] = passed ? note.split(" · ") : [note, ""];
  return (
    <button
      type="button"
      aria-label={action}
      onClick={onClick}
      className="flex items-center gap-3 rounded-[var(--radius-xl)] border border-grey-100 bg-white px-3 py-3 text-left hover:border-purple-300 focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_rgba(158,119,237,0.24)]"
    >
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-[var(--radius-md)]", well)}>
        <Glyph src={icon} className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-[22px] font-bold text-black">{value}</span>
        <span className="block text-[13px] leading-[18px] text-grey-600">
          {tone === "issues" ? (
            <>
              {left} · <span className="font-bold text-error-600">{issueCount} to fix</span>
            </>
          ) : tone === "pass" ? (
            <>
              {left} · <span className="font-bold text-success-600">{right}</span>
            </>
          ) : (
            note
          )}
        </span>
      </span>
      <Glyph src={caretDown} className="size-[18px] shrink-0 text-purple-600" />
    </button>
  );
}

function PermitsCard({
  permits,
  docs,
  copy,
  status,
  footerRef,
  onPrimary,
}: {
  permits: string[];
  docs: V53Doc[];
  copy: ReturnType<typeof v54ResultsCopy>;
  status: ReturnType<typeof v54Status>;
  footerRef: RefObject<HTMLDivElement | null>;
  onPrimary: () => void;
}) {
  const groups = v54Groups(permits, docs);
  const [open, setOpen] = useState(groups.find((group) => v54HotworkPermit(group.permit))?.permit ?? groups[0]?.permit ?? "");
  const [req, setReq] = useState("");
  const [samples, setSamples] = useState<V53Doc | null>(null);

  return (
    <article
      id="v54-permits"
      className="scroll-mt-16 rounded-[var(--radius-2xl)] border border-grey-100 bg-white [display:flow-root] [overflow:clip]"
    >
      <header className="flex items-start gap-3 px-5 pt-6 pb-2 tablet:px-8">
        <span className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] bg-purple-100 text-purple-600">
          <Glyph src={fileIcon} className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 className="flex items-start gap-2 text-xl leading-6 font-bold text-black">
            <span>Sub-permits</span>
            <span className="mt-0.5 inline-flex h-6 shrink-0 items-center rounded-[6px] bg-grey-75 px-2 text-sm leading-[18px] font-bold text-grey-700">
              {permits.length}
            </span>
          </h3>
          <p className="mt-1 text-sm leading-[18px] text-grey-600">Upload each permit’s supporting documents into screening. Then apply in OneCalendar.</p>
        </div>
      </header>
      <div className="flex flex-col gap-3 px-5 pt-4 pb-6 tablet:px-8">
        {groups.map((group) => {
          const shown = open === group.permit;
          const total = group.docs.length + group.shared.length;
          return (
            <section
              key={group.permit}
              className={cn("rounded-[var(--radius-xl)] border [overflow:clip]", shown ? "border-purple-300" : "border-grey-100")}
            >
              <button
                type="button"
                aria-expanded={shown}
                onClick={() => setOpen(shown ? "" : group.permit)}
                className={cn(
                  "flex w-full items-start gap-3 px-4 py-4 text-left tablet:items-center tablet:px-6 tablet:py-5",
                  shown && "sticky top-0 z-[5] border-b border-purple-200 bg-purple-100",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-[var(--radius-md)]",
                    shown ? "bg-purple-200 text-purple-600" : "bg-grey-75 text-grey-600",
                  )}
                >
                  <Glyph src={fileIcon} className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg leading-[22px] font-bold text-black">{group.permit}</span>
                  {v54HotworkPermit(group.permit) ? (
                    <span className="mt-0.5 flex items-start gap-1.5 text-[13px] leading-[18px] text-grey-600">
                      <Glyph src={calendarIcon} className="mt-0.5 size-3.5 shrink-0 text-[#8D7046]" />
                      3 hot work rules to check before you apply
                    </span>
                  ) : null}
                  <span className="mt-1 flex flex-wrap items-center gap-2 tablet:hidden">
                    {status === "pass" ? (
                      <span className="inline-flex h-[22px] items-center gap-1 rounded-[6px] bg-success-200 px-2 text-[11px] leading-[14px] font-bold text-success-600">
                        <span className="size-1.5 rounded-full bg-current" />
                        Passed screening
                      </span>
                    ) : null}
                    <span className="text-sm leading-[18px] text-grey-600">{countLabel(total, "document", "documents")}</span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2 pt-0.5 tablet:pt-0">
                  {status === "pass" ? (
                    <span className="hidden h-[22px] items-center gap-1 rounded-[6px] bg-success-200 px-2 text-[11px] leading-[14px] font-bold text-success-600 tablet:inline-flex">
                      <span className="size-1.5 rounded-full bg-current" />
                      Passed screening
                    </span>
                  ) : null}
                  <span className="hidden text-sm leading-[18px] whitespace-nowrap text-grey-600 tablet:inline">{countLabel(total, "document", "documents")}</span>
                  <Glyph src={shown ? caretUp : caretDown} className="text-grey-500" />
                </span>
              </button>
              {shown ? (
                <div className="flex flex-col gap-2 bg-grey-25 px-4 pt-4 pb-5 tablet:px-6">
                  {v54HotworkPermit(group.permit) ? <HotworkPlan /> : null}
                  <p className="text-xs leading-4 font-bold tracking-[0.06em] text-purple-700 uppercase">
                    {group.permit} documents · {total}
                  </p>
                  {group.docs.map((doc) => (
                    <DocLine
                      key={doc.name}
                      doc={doc}
                      shared={false}
                      open={req === doc.name}
                      onToggle={() => setReq(req === doc.name ? "" : doc.name)}
                      onSamples={() => setSamples(doc)}
                    />
                  ))}
                  {group.shared.map((doc) => (
                    <DocLine
                      key={`shared-${doc.name}`}
                      doc={doc}
                      shared
                      open={req === `shared-${doc.name}`}
                      onToggle={() => setReq(req === `shared-${doc.name}` ? "" : `shared-${doc.name}`)}
                      onSamples={() => setSamples(doc)}
                    />
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
      <div
        ref={footerRef}
        className="mx-5 mb-6 flex flex-col gap-3 rounded-[var(--radius-md)] bg-purple-100 px-4 py-4 tablet:mx-8 tablet:flex-row tablet:items-center tablet:px-5"
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-[18px] font-bold text-black">{copy.footerTitle}</p>
          <p className="mt-1 text-sm leading-[18px] text-grey-600">{copy.footerNote}</p>
        </div>
        <ActionButton variant="primary" size="md" iconEnd={<Glyph src={arrowRight} />} onClick={onPrimary}>
          {copy.footerAction}
        </ActionButton>
      </div>
      {samples ? <SamplesModal doc={sampleRow(samples)} onClose={() => setSamples(null)} /> : null}
    </article>
  );
}

function DocLine({
  doc,
  shared,
  open,
  onToggle,
  onSamples,
}: {
  doc: V53Doc;
  shared: boolean;
  open: boolean;
  onToggle: () => void;
  onSamples: () => void;
}) {
  const screen = v37DocumentScreen(doc.name);
  return (
    <div className={cn("overflow-hidden rounded-[var(--radius-xl)] border bg-white", open ? "border-grey-200" : "border-grey-100")}>
      <button type="button" onClick={onToggle} className="flex w-full flex-col gap-3 px-4 py-3 text-left hover:bg-purple-100 tablet:flex-row tablet:items-center">
        <span className="flex min-w-0 flex-1 items-start gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-[var(--radius-md)] border border-grey-100 bg-white text-grey-700">
            <Glyph src={fileIcon} className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2 text-sm leading-[18px] font-bold text-black">
              {doc.name}
              {shared ? (
                <span className="inline-flex h-5 items-center rounded-[6px] border border-grey-100 bg-white px-2 text-xs leading-4 font-bold text-grey-600">
                  Same file for every permit
                </span>
              ) : null}
            </span>
            <span className="mt-0.5 block text-xs leading-4 text-grey-600">
              {shared ? "Upload it once. In OneCalendar, attach this same file to each sub-permit." : doc.group === "maybe" ? `May be needed: ${doc.because}` : doc.because}
            </span>
          </span>
        </span>
        <span className="inline-flex items-center gap-1 self-start pl-11 text-sm leading-[18px] font-bold text-purple-600 tablet:self-center tablet:pl-0">
          {open ? "Hide requirements" : "Requirements"}
          <Glyph src={open ? caretUp : caretDown} />
        </span>
      </button>
      {open ? (
        <div className="border-t border-grey-100 px-4 py-3 tablet:pl-16">
          <p className="text-xs leading-4 font-bold tracking-[0.06em] text-grey-600 uppercase">Your file must</p>
          <ul className="mt-2 list-disc pl-5">
            {screen.requirements.map((line) => (
              <li key={line} className="text-sm leading-5 text-black">
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs leading-4 text-grey-600">Formats: {screen.formats}</p>
          <ActionButton variant="tertiary" size="sm" className="mt-3" iconStart={<Glyph src={sampleIcon} />} onClick={onSamples}>
            View Sample
          </ActionButton>
        </div>
      ) : null}
    </div>
  );
}

function HotworkPlan() {
  return (
    <div className="mb-3 rounded-[var(--radius-xl)] border border-[#F2EADF] bg-[#FBF8F5] px-4 py-4 tablet:px-5">
      <div className="flex flex-col gap-3 tablet:flex-row tablet:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[#F2EADF] text-[#8D7046]">
            <Glyph src={calendarIcon} className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] leading-5 font-bold text-black">Check before you apply</p>
            <p className="mt-0.5 text-[13px] leading-[18px] text-grey-600">
              These rules affect how you plan the job. Read them before you prepare your documents.
            </p>
          </div>
        </div>
      </div>
      <ol className="mt-3 list-decimal pl-11">
        {HOTWORK_PLAN.map((rule) => (
          <li key={rule.cite} className="border-t border-[#F2EADF] py-2 first:border-t-0">
            <p className="text-sm leading-5 font-bold text-black">{rule.text}</p>
            <p className="text-xs leading-4 text-grey-500">Hot work rule · {rule.cite}</p>
          </li>
        ))}
      </ol>
      <p className="mt-2 pl-11 text-[13px] leading-[18px] text-grey-600">All hot work rules are listed under Guidelines.</p>
    </div>
  );
}

function ChecksCard({ checks, hasPermit, role }: { checks: V53Check[]; hasPermit: boolean; role: Role }) {
  const [openCheck, setOpenCheck] = useState<string>("");
  const phases = V54_CHECK_PHASES.map((phase) => ({
    ...phase,
    note: CHECK_NOTES[phase.id],
    rows: checks.filter((check) => v54CheckPhase(check) === phase.id),
  })).filter((phase) => phase.rows.length > 0);

  return (
    <article id="v54-checks" className="scroll-mt-16 overflow-hidden rounded-[var(--radius-2xl)] border border-grey-100 bg-white">
      <header className="flex items-start gap-3 px-5 pt-6 pb-2 tablet:px-8">
        <span className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] bg-success-100 text-success-800">
          <Glyph src={checkIcon} className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 className="flex items-start gap-2 text-xl leading-6 font-bold text-black">
            <span>Other Submissions & Approvals</span>
            <span className="mt-0.5 inline-flex h-6 shrink-0 items-center rounded-[6px] bg-grey-75 px-2 text-sm leading-[18px] font-bold text-grey-700">
              {checks.length}
            </span>
          </h3>
          <p className="mt-1 text-sm leading-[18px] text-grey-600">
            {hasPermit
              ? "Submissions, requests and sign-offs needed alongside your works. These are not part of document screening."
              : "A couple of things to arrange alongside your works. These apply even when no permit is required."}
          </p>
        </div>
      </header>
      <div className="px-5 pt-4 pb-6 tablet:px-8">
        {phases.length === 0 ? <p className="text-sm leading-[18px] text-grey-600">No submissions apply to these answers.</p> : null}
        {phases.length > 1 ? (
          <div className={cn("mb-5 grid gap-3", phases.length === 2 ? "tablet:grid-cols-2" : "tablet:grid-cols-3")}>
            {phases.map((phase) => (
              <PhaseTile
                key={phase.id}
                title={phase.title}
                note={countLabel(phase.rows.length, "item", "items")}
                onClick={() => jumpTo(`v54-check-${phase.id}`)}
              />
            ))}
          </div>
        ) : null}
        <div className="flex flex-col gap-4">
          {phases.map((phase) => (
            <section key={phase.id} id={`v54-check-${phase.id}`} className="scroll-mt-16 overflow-hidden rounded-[var(--radius-xl)] border border-grey-100">
              <header className="flex items-start gap-3 border-b border-grey-100 bg-[#FBF8F5] px-4 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[#F2EADF] text-[#8D7046]">
                  <Glyph src={checkIcon} className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base leading-5 font-bold text-black">{phase.title}</p>
                  <p className="text-sm leading-[18px] text-grey-600">{phase.note}</p>
                </div>
                <span className="shrink-0 pt-0.5 text-sm leading-[18px] font-bold text-grey-600">{countLabel(phase.rows.length, "item", "items")}</span>
              </header>
              {phase.rows.map((check, index) => {
                const open = openCheck === check.id;
                return (
                  <div key={check.id} className="border-t border-grey-100 first:border-t-0">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenCheck(open ? "" : check.id)}
                      className="flex w-full items-start gap-3 px-4 py-4 text-left hover:bg-purple-100"
                    >
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-grey-200 text-xs leading-4 font-bold text-grey-700">
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] leading-6 font-bold text-black">{check.title}</span>
                        <span className="mt-1 block text-sm leading-[18px] text-grey-600">
                          {check.ifApplies
                            ? `Needed because ${v54CheckBecause(check)}`
                            : `Needed because your works include ${v54CheckBecause(check)}`}
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1 text-[13px] leading-[18px] text-grey-600">
                          <Glyph src={personIcon} className="size-3.5 text-grey-500" />
                          Involves {v54Involves(check.people, role)}
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 pt-0.5 text-sm leading-[18px] font-bold text-purple-600">
                        {open ? "Hide steps" : "What to do"}
                        <Glyph src={open ? caretUp : caretDown} />
                      </span>
                    </button>
                    {open ? (
                      <div className="flex gap-3 px-4 pb-4">
                        <span className="size-6 shrink-0" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <ol className="list-decimal pl-5">
                            {check.points.map((point) => (
                              <li key={point} className="mt-1 text-sm leading-5 text-grey-700">
                                {point}
                              </li>
                            ))}
                          </ol>
                          {check.documents ? (
                            <p className="mt-2 rounded-[var(--radius-md)] bg-grey-50 px-3 py-2 text-sm leading-[18px] text-grey-700">
                              Documents: {check.documents}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}

function PhaseTile({ title, note, onClick }: { title: string; note: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-[var(--radius-xl)] border border-grey-100 bg-white px-3 py-3 text-left hover:border-purple-300 hover:bg-[#FBF8F5] focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_rgba(158,119,237,0.24)]"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[#F2EADF] text-[#8D7046]">
        <Glyph src={fileIcon} className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-[22px] font-bold text-black">{title}</span>
        <span className="block text-[13px] leading-[18px] text-grey-600">{note}</span>
      </span>
      <Glyph src={caretDown} className="size-[18px] shrink-0 text-purple-600" />
    </button>
  );
}

function GuidelinesCard({
  topics,
  rows,
  startChip,
}: {
  topics: V53Topic[];
  rows: V53Obligation[] | null;
  startChip: string;
}) {
  const [chip, setChip] = useState(startChip || topics[0]?.id || "");
  const [open, setOpen] = useState("");
  useEffect(() => {
    setChip(startChip || topics[0]?.id || "");
  }, [startChip]);
  const pool = (rows ?? []).filter((row) => topics.some((topic) => topic.id === row.topic));
  const current = topics.find((topic) => topic.id === chip) ?? null;
  const topicCount = (topic: V53Topic) => pool.filter((row) => row.topic === topic.id).length;
  const visibleTopics = current ? [current] : topics.filter((topic) => topicCount(topic) > 0);
  const shownCount = current ? topicCount(current) : pool.length;

  return (
    <article id="v54-guidelines" className="scroll-mt-16 overflow-hidden rounded-[var(--radius-2xl)] border border-grey-100 bg-white">
      <header className="flex items-start gap-3 px-5 pt-6 pb-2 tablet:px-8">
        <span className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] bg-warning-100 text-warning-800">
          <Glyph src={fileIcon} className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 className="flex items-start gap-2 text-xl leading-6 font-bold text-black">
            <span>Guidelines</span>
            <span className="mt-0.5 inline-flex h-6 shrink-0 items-center rounded-[6px] bg-grey-75 px-2 text-sm leading-[18px] font-bold text-grey-700">
              {pool.length}
            </span>
          </h3>
          <p className="mt-1 text-sm leading-[18px] text-grey-600">
            {current
              ? `Rules to follow on site, in the order you’ll need them. Showing the ${shownCount} from ${current.title}; clear the filter to see all.`
              : "Rules to follow on site, in the order you’ll need them, grouped by type of work. Pick a type to narrow the list."}
          </p>
        </div>
      </header>
      <div className="px-5 pt-4 pb-6 tablet:px-8">
        {!rows ? (
          <p className="text-sm leading-[18px] text-grey-600">Loading guidelines…</p>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap gap-2">
              {topics
                .filter((topic) => topicCount(topic) > 0)
                .map((topic) => {
                  const on = current?.id === topic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setChip(on ? "" : topic.id)}
                      className={cn(
                        "inline-flex h-[30px] items-center gap-1 rounded-[6px] border px-3 text-sm leading-[18px] font-bold",
                        on
                          ? "border-purple-300 bg-purple-200 pr-1.5 text-purple-600"
                          : "border-grey-100 bg-grey-25 text-grey-700 hover:border-grey-200 hover:bg-grey-75",
                      )}
                    >
                      {topic.title} <span className="font-bold">{topicCount(topic)}</span>
                      {on ? <Glyph src={closeIcon} className="size-3 opacity-50" /> : null}
                    </button>
                  );
                })}
            </div>
            {visibleTopics.map((topic) => {
              const topicRows = pool.filter((row) => row.topic === topic.id);
              const phases = GUIDELINE_PHASES.map((phase) => ({
                ...phase,
                rows: topicRows.filter((row) => v53TopicPhase(row.topic) === phase.id),
              })).filter((phase) => phase.rows.length > 0);
              return (
                <section key={topic.id} className="mb-6 last:mb-0">
                  {!current ? (
                    <h4 className="mb-3 flex items-center gap-2 text-lg leading-6 font-bold text-black">
                      {topic.title}
                      <span className="text-sm leading-[18px] font-normal text-grey-600">{countLabel(topicRows.length, "rule", "rules")}</span>
                    </h4>
                  ) : null}
                  {phases.length > 1 ? (
                    <div className={cn("mb-4 grid gap-3", phases.length === 2 ? "tablet:grid-cols-2" : "tablet:grid-cols-3")}>
                      {phases.map((phase) => (
                        <PhaseTile
                          key={phase.id}
                          title={phase.title}
                          note={countLabel(phase.rows.length, "rule", "rules")}
                          onClick={() => jumpTo(`v54-guide-${topic.id}-${phase.id}`)}
                        />
                      ))}
                    </div>
                  ) : null}
                  {phases.map((phase) => (
                    <section
                      key={phase.id}
                      id={`v54-guide-${topic.id}-${phase.id}`}
                      className="mb-4 scroll-mt-16 overflow-hidden rounded-[var(--radius-xl)] border border-grey-100 last:mb-0"
                    >
                      <header className="flex items-start gap-3 border-b border-grey-100 bg-[#FBF8F5] px-4 py-4">
                        <span className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] bg-[#F2EADF] text-[#8D7046]">
                          <Glyph src={fileIcon} className="size-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-base leading-5 font-bold text-black">{phase.title}</p>
                          <p className="text-sm leading-[18px] text-grey-600">{phase.note}</p>
                        </div>
                        <span className="shrink-0 pt-0.5 text-sm leading-[18px] font-bold text-grey-600">{countLabel(phase.rows.length, "rule", "rules")}</span>
                      </header>
                      {phase.rows.map((row, index) => {
                        const on = open === row.id;
                        return (
                          <div key={row.id} className="border-t border-grey-100">
                            <button
                              type="button"
                              aria-expanded={on}
                              onClick={() => setOpen(on ? "" : row.id)}
                              className="flex w-full items-start gap-3 px-4 py-4 text-left hover:bg-purple-100"
                            >
                              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-grey-200 text-xs leading-4 font-bold text-grey-700">
                                {index + 1}
                              </span>
                              <span className="min-w-0 flex-1 text-[15px] leading-6 font-bold text-black">{row.text}</span>
                              <span className="inline-flex shrink-0 items-center gap-1 pt-0.5 text-sm leading-[18px] font-bold text-purple-600">
                                {on ? "Hide source" : "Source"}
                                <Glyph src={on ? caretUp : caretDown} />
                              </span>
                            </button>
                            {on ? (
                              <div className="flex gap-3 px-4 pb-4 text-sm leading-5 text-grey-600">
                                <span className="size-6 shrink-0" aria-hidden="true" />
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs leading-4 font-bold text-black">Where this comes from</p>
                                  <p className="mt-1">
                                    {row.cite} · {row.doc === "RR" ? "Renovation Requirements" : "Tenant-Contractor Kit"}
                                  </p>
                                </div>
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </section>
                  ))}
                </section>
              );
            })}
          </>
        )}
      </div>
    </article>
  );
}

function PrintSheet({
  unit,
  hasPermit,
  permits,
  docs,
  checks,
  topics,
  rows,
  onClose,
}: {
  unit: Unit;
  hasPermit: boolean;
  permits: string[];
  docs: V53Doc[];
  checks: V53Check[];
  topics: V53Topic[];
  rows: V53Obligation[] | null;
  onClose: () => void;
}) {
  const groups = v54Groups(permits, docs);
  const pool = (rows ?? []).filter((row) => topics.some((topic) => topic.id === row.topic));
  return (
    <TempoModal onClose={onClose} titleId="v54-print" title={`Print all · Unit ${unit.unitNo}`} subtitle={unitLine(unit)}>
      <div className="max-h-[60vh] overflow-auto px-1">
        <p className="text-sm leading-5 text-grey-600">
          Everything on your results page in one printout: documents and what each must show, other submissions and approvals, and every on-site guideline.
        </p>
        {hasPermit
          ? groups.map((group) => (
              <section key={group.permit} className="mt-4">
                <h4 className="text-sm leading-[18px] font-bold text-black">{group.permit}</h4>
                <ul className="mt-2 list-disc pl-5">
                  {[...group.docs, ...group.shared].map((doc) => {
                    const screen = v37DocumentScreen(doc.name);
                    return (
                      <li key={`${group.permit}-${doc.name}`} className="text-sm leading-5 text-black">
                        <span className="font-bold">{doc.name}</span>: {screen.requirements.join("; ")}.{" "}
                        <span className="text-grey-600">{screen.formats}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          : null}
        <section className="mt-4">
          <h4 className="text-sm leading-[18px] font-bold text-black">Other Submissions & Approvals</h4>
          {V54_CHECK_PHASES.map((phase) => {
            const phaseRows = checks.filter((check) => v54CheckPhase(check) === phase.id);
            if (phaseRows.length === 0) return null;
            return (
              <div key={phase.id} className="mt-2">
                <p className="text-xs leading-4 font-bold text-grey-600">{phase.title}</p>
                <ul className="mt-1 list-disc pl-5">
                  {phaseRows.map((check) => (
                    <li key={check.id} className="text-sm leading-5 text-black">
                      <span className="font-bold">{check.title}</span> · Involves {check.people}. {check.points.join(" ")}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>
        {hasPermit ? (
          <section className="mt-4">
            <h4 className="text-sm leading-[18px] font-bold text-black">Guidelines</h4>
            {topics.map((topic) => {
              const topicRows = pool.filter((row) => row.topic === topic.id);
              if (topicRows.length === 0) return null;
              return (
                <div key={topic.id} className="mt-2">
                  <p className="text-sm leading-5 font-bold text-black">{topic.title}</p>
                  {GUIDELINE_PHASES.map((phase) => {
                    const phaseRows = topicRows.filter((row) => v53TopicPhase(row.topic) === phase.id);
                    if (phaseRows.length === 0) return null;
                    return (
                      <div key={phase.id} className="mt-1">
                        <p className="text-xs leading-4 font-bold text-grey-600">{phase.title}</p>
                        <ul className="list-disc pl-5">
                          {phaseRows.map((row) => (
                            <li key={row.id} className="text-sm leading-5 text-black">
                              {row.text}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </section>
        ) : null}
      </div>
      <div className="mt-4 flex justify-end">
        <ActionButton variant="secondaryColored" size="md" onClick={() => window.print()}>
          Print
        </ActionButton>
      </div>
    </TempoModal>
  );
}
