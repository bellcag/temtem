import { useEffect, useMemo, useState } from "react";
import { ActionButton, ActionButtonIcon } from "@/components/dls/ActionButton";
import { Banner } from "@/components/dls/Banner";
import { TempoModal } from "@/components/dls/SheetFrame";
import { V54Journey, type V54Stage } from "@/components/v54/Journey";
import { SamplesModal } from "@/pages/WorksV28Screener";
import { v37DocumentScreen } from "@/lib/process-v28-document-row";
import {
  attachV28Doc,
  flagV28Docs,
  readV28Attachments,
  readV28Screen,
  removeV28Doc,
  V28_SCREEN_EVENT,
  V53_PACK_NAME,
  v28DecideResult,
  v28FlaggedCount,
  writeV28Screen,
  type V28ApplyStep,
} from "@/lib/process-v28-screener";
import { downloadV31PermitZip } from "@/lib/process-v31-works";
import { v53DocPermit, v53Documents, type V53Doc } from "@/lib/process-v53-documents";
import {
  readV54Skipped,
  v54Attachment,
  v54FileName,
  v54Groups,
  v54IssueDocs,
  v54Status,
  v54UploadedCount,
  writeV54Skipped,
} from "@/lib/process-v54";
import type { QuizState } from "@/lib/process-planned-works-quiz";
import type { Unit } from "@/lib/tenancy-data";
import type { V26ChecklistDoc, V26Work } from "@/lib/process-v26-works";
import { cn } from "@/lib/utils";
import arrowRight from "@/assets/figma/arrow-right.svg";
import caretDown from "@/assets/figma/caret-down.svg";
import caretUp from "@/assets/figma/caret-up.svg";
import downloadIcon from "@/assets/figma/download.svg";
import fileIcon from "@/assets/figma/file.svg";
import sampleIcon from "@/assets/figma/documents-sample.svg";

function Glyph({ src, className }: { src: string; className?: string }) {
  return <ActionButtonIcon src={src} className={className} />;
}

function sampleRow(doc: V53Doc): V26ChecklistDoc {
  return {
    permitName: V53_PACK_NAME,
    doc: { name: doc.name, need: doc.group === "maybe" ? "rr-if-applies" : "required", supplier: "contractor", sources: [] },
    need: doc.group === "maybe" ? "If applicable" : "Required",
    who: doc.because,
  };
}

export function V54Screening({
  work,
  unit,
  quiz,
  permits,
  canWrite,
  step,
  onStep,
  onBack,
}: {
  work: V26Work;
  unit: Unit;
  quiz: QuizState;
  permits: string[];
  canWrite: boolean;
  step: V28ApplyStep;
  onStep: (step: V28ApplyStep) => void;
  onBack: () => void;
}) {
  const docs = useMemo(() => v53Documents(quiz, unit), [quiz, unit]);
  const [tick, setTick] = useState(0);
  const [req, setReq] = useState("");
  const [samples, setSamples] = useState<V53Doc | null>(null);
  const [passedOpen, setPassedOpen] = useState(false);
  const [openPermit, setOpenPermit] = useState(permits[0] ?? "");
  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(V28_SCREEN_EVENT, refresh);
    return () => window.removeEventListener(V28_SCREEN_EVENT, refresh);
  }, []);
  const attachments = useMemo(() => readV28Attachments(unit.id, work.id), [tick, unit.id, work.id]);
  const screen = useMemo(() => readV28Screen(unit.id, work.id), [tick, unit.id, work.id]);
  const skipped = useMemo(() => readV54Skipped(unit.id, work.id), [tick, unit.id, work.id]);
  const status = v54Status(docs, attachments, skipped, screen);
  const uploaded = v54UploadedCount(docs, attachments, skipped);
  const left = docs.filter((doc) => !v54Attachment(attachments, doc.name) && !skipped.includes(doc.name)).length;
  const issues = v54IssueDocs(docs, attachments, skipped);
  const view: "upload" | "screen" | "results" | "apply" =
    step === "apply"
      ? "apply"
      : step === "screen" || screen.result === "running"
        ? "screen"
        : step === "results" && (status === "issues" || status === "pass")
          ? "results"
          : "upload";

  useEffect(() => {
    if (view !== "screen") return;
    const current = readV28Screen(unit.id, work.id);
    if (current.result === "pass" || current.result === "issues") {
      onStep("results");
      return;
    }
    if (current.result !== "running") writeV28Screen(unit.id, work.id, { result: "running", runs: current.runs });
    const wait = window.setTimeout(() => {
      const atts = readV28Attachments(unit.id, work.id);
      let result = v28DecideResult({
        workId: work.id,
        attached: Object.keys(atts).length,
        runs: current.runs,
        flagged: v28FlaggedCount(atts),
      });
      if (result === "issues" && v28FlaggedCount(atts) === 0) {
        const first = docs.filter((doc) => v54Attachment(atts, doc.name)).slice(0, 2);
        flagV28Docs(
          unit.id,
          work.id,
          first.map((doc, index) => ({
            name: doc.name,
            issue: index === 0 ? "This file does not meet a listed requirement." : "A required detail is missing from this file.",
          })),
        );
      }
      const stillSkipped = readV54Skipped(unit.id, work.id);
      const missing = docs.some((doc) => stillSkipped.includes(doc.name) || !v54Attachment(readV28Attachments(unit.id, work.id), doc.name));
      if (result === "pass" && missing) result = "issues";
      writeV28Screen(unit.id, work.id, { result: result === "error" ? "issues" : result, runs: current.runs + 1 });
      onStep("results");
    }, 2200);
    return () => window.clearTimeout(wait);
  }, [view, unit.id, work.id, docs, onStep]);

  const attach = (doc: V53Doc) => {
    attachV28Doc(unit.id, work.id, V53_PACK_NAME, doc.name, v54FileName(doc.name));
    writeV54Skipped(
      unit.id,
      work.id,
      skipped.filter((name) => name !== doc.name),
    );
    setTick((value) => value + 1);
  };
  const skip = (doc: V53Doc) => {
    removeV28Doc(unit.id, work.id, V53_PACK_NAME, doc.name);
    writeV54Skipped(unit.id, work.id, [...skipped, doc.name]);
    setTick((value) => value + 1);
  };
  const unskip = (doc: V53Doc) => {
    writeV54Skipped(
      unit.id,
      work.id,
      skipped.filter((name) => name !== doc.name),
    );
    setTick((value) => value + 1);
  };

  const go = (stage: V54Stage) => {
    if (stage === "results") onBack();
    else if (stage === "apply") onStep("apply");
    else if (status === "issues" || status === "pass") onStep("results");
    else onStep("upload");
  };

  const screenNote =
    status === "pass" ? "Passed · screened just now" : status === "issues" ? `${issues.length} to fix` : status === "draft" ? `${uploaded} of ${docs.length} uploaded` : "Upload, we check, you fix";

  if (view === "apply") {
    return (
      <ApplyPage
        docs={docs}
        permits={permits}
        attachments={attachments}
        skipped={skipped}
        passed={status === "pass"}
        unit={unit}
        work={work}
        screenNote={screenNote}
        onGo={go}
        onFix={() => onStep(status === "issues" ? "results" : "upload")}
        openPermit={openPermit}
        setOpenPermit={setOpenPermit}
      />
    );
  }

  return (
    <article className="overflow-hidden rounded-[var(--radius-xl)] border border-grey-100 bg-white">
      <header className="px-5 pt-6 tablet:px-8">
        <ActionButton variant="tertiary" size="sm" onClick={onBack}>
          ← Back to results
        </ActionButton>
        <h2 className="mt-2 text-xl leading-6 font-bold text-black">Screen your documents</h2>
        <p className="mt-1 text-sm leading-[18px] text-grey-600">We check your files against CAG’s requirements before you apply. Nothing is submitted.</p>
        <div className="mt-4">
          <V54Journey
            current="screen"
            screenNote={screenNote}
            applyNote={status === "pass" ? "Ready to take your files across" : "After your documents pass"}
            passed={status === "pass"}
            onGo={go}
          />
        </div>
        <ol className="mt-4 flex gap-6 border-b border-grey-100">
          {(["Upload", "Screening", "Results"] as const).map((label, index) => {
            const on = (view === "upload" && index === 0) || (view === "screen" && index === 1) || (view === "results" && index === 2);
            return (
              <li key={label} className={cn("flex items-center gap-2 pb-2 text-sm leading-[18px]", on ? "border-b-2 border-purple-600 font-bold text-purple-600" : "text-grey-400")}>
                <span className={cn("grid size-5 place-items-center rounded-full text-xs leading-4 font-bold", on ? "bg-purple-600 text-white" : "bg-grey-50")}>{index + 1}</span>
                {label}
              </li>
            );
          })}
        </ol>
      </header>

      {view === "screen" ? (
        <div className="px-5 py-16 text-center tablet:px-8">
          <div className="mx-auto size-12 animate-spin rounded-full border-4 border-purple-100 border-t-purple-600" />
          <h3 className="mt-4 text-lg leading-[22px] font-bold text-black">Checking {uploaded} documents against CAG’s requirements</h3>
          <p className="mt-1 text-sm leading-[18px] text-grey-600">This usually takes 1–3 minutes. You can leave and come back; we’ll keep your results.</p>
        </div>
      ) : null}

      {view === "upload" ? (
        <>
          <div className="flex flex-col gap-5 px-5 py-5 tablet:px-8">
            <section className="rounded-[var(--radius-xl)] border border-purple-300 bg-purple-100 px-4 py-3">
              <p className="text-xs leading-4 font-bold tracking-[0.06em] text-grey-500 uppercase">One file for every permit</p>
              {docs
                .filter((doc) => doc.group === "always")
                .map((doc) => (
                  <UploadRow
                    key={doc.name}
                    doc={doc}
                    note="Upload once. Every sub-permit uses this file."
                    file={v54Attachment(attachments, doc.name)?.fileName}
                    skipped={skipped.includes(doc.name)}
                    open={req === doc.name}
                    canWrite={canWrite}
                    onReq={() => setReq(req === doc.name ? "" : doc.name)}
                    onSample={() => setSamples(doc)}
                    onUpload={() => attach(doc)}
                    onSkip={() => skip(doc)}
                    onUnskip={() => unskip(doc)}
                  />
                ))}
            </section>
            {v54Groups(permits, docs).map((group) => (
              <section key={group.permit}>
                <h3 className="text-sm leading-[18px] font-bold text-black">
                  {group.permit} <span className="font-normal text-grey-500">{group.docs.length} documents</span>
                </h3>
                <div className="mt-2 flex flex-col gap-2">
                  {group.docs.map((doc) => (
                    <UploadRow
                      key={doc.name}
                      doc={doc}
                      note={doc.because}
                      file={v54Attachment(attachments, doc.name)?.fileName}
                      skipped={skipped.includes(doc.name)}
                      open={req === doc.name}
                      canWrite={canWrite}
                      onReq={() => setReq(req === doc.name ? "" : doc.name)}
                      onSample={() => setSamples(doc)}
                      onUpload={() => attach(doc)}
                      onSkip={() => skip(doc)}
                      onUnskip={() => unskip(doc)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
          <div className="flex flex-col gap-3 bg-grey-800 px-5 py-4 text-white tablet:flex-row tablet:items-center tablet:px-8">
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-[18px] font-bold">
                {uploaded} uploaded · {skipped.length} skipped · {left} to go
              </p>
              <p className="text-xs leading-4 text-grey-200">
                {left === 0 ? "Ready to screen. Skipped files will show as still needed." : "Upload or skip every file to screen. Saved as you go, so you can come back later."}
              </p>
            </div>
            <ActionButton variant="secondary" size="md" disabled={!canWrite || left > 0} iconEnd={<Glyph src={arrowRight} />} onClick={() => onStep("screen")}>
              Screen documents
            </ActionButton>
          </div>
        </>
      ) : null}

      {view === "results" && status === "pass" ? (
        <div className="px-5 py-5 tablet:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-success-100 px-3 py-1 text-sm leading-[18px] font-bold text-success-800">Passed screening</span>
            <span className="text-sm leading-[18px] text-grey-600">{docs.length} documents · screened just now</span>
          </div>
          <h3 className="mt-3 text-xl leading-6 font-bold text-black">Your documents are ready for OneCalendar</h3>
          <p className="mt-1 text-sm leading-[18px] text-grey-600">Screening isn’t approval. You apply in OneCalendar, and CAG approves there.</p>
          <div className="mt-5 flex flex-col gap-3 border-t border-grey-100 pt-5 tablet:flex-row tablet:items-center">
            <div className="min-w-0 flex-1">
              <p className="text-base leading-5 font-bold text-black">Next: take your files to OneCalendar</p>
              <p className="mt-1 text-sm leading-[18px] text-grey-600">We’ve put the steps on one page: the download, which sub-permits to add, and which file goes where.</p>
            </div>
            <ActionButton variant="primary" size="md" iconEnd={<Glyph src={arrowRight} />} onClick={() => onStep("apply")}>
              Apply in OneCalendar
            </ActionButton>
          </div>
        </div>
      ) : null}

      {view === "results" && status !== "pass" ? (
        <>
          <div className="grid gap-3 px-5 pt-5 tablet:grid-cols-2 tablet:px-8">
            <div className="rounded-[var(--radius-xl)] bg-error-100 px-4 py-4 text-error-600">
              <p className="text-2xl leading-[30px] font-bold">{issues.length === 1 ? "1 document" : `${issues.length} documents`}</p>
              <p className="text-sm leading-[18px]">need fixing before you apply</p>
            </div>
            <div className="rounded-[var(--radius-xl)] bg-success-100 px-4 py-4 text-success-800">
              <p className="text-2xl leading-[30px] font-bold">{docs.length - issues.length === 1 ? "1 document" : `${Math.max(docs.length - issues.length, 0)} documents`}</p>
              <p className="text-sm leading-[18px]">passed screening</p>
            </div>
          </div>
          <div className="flex flex-col gap-4 px-5 py-5 tablet:px-8">
            {issues.map((doc) => {
              const file = v54Attachment(attachments, doc.name);
              const skippedDoc = skipped.includes(doc.name);
              return (
                <div key={doc.name} className="overflow-hidden rounded-[var(--radius-xl)] border border-error-200">
                  <div className="flex flex-wrap items-center gap-3 px-3 py-3">
                    <Glyph src={fileIcon} className="size-5 text-purple-600" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-[18px] font-bold text-black">{doc.name}</p>
                      <p className="text-xs leading-4 text-grey-600">{skippedDoc ? "Not uploaded" : file?.fileName}</p>
                    </div>
                    {file && !file.issue && !skippedDoc ? (
                      <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs leading-4 font-bold text-purple-700">New file ready</span>
                    ) : (
                      <>
                        <span className="rounded-full bg-error-100 px-2 py-0.5 text-xs leading-4 font-bold text-error-600">{skippedDoc ? "Still needed" : "Needs fixing"}</span>
                        {canWrite ? (
                          <ActionButton variant="secondary" size="sm" onClick={() => attach(doc)}>
                            Upload {skippedDoc ? "file" : "new file"}
                          </ActionButton>
                        ) : null}
                      </>
                    )}
                  </div>
                  {file?.issue || skippedDoc ? (
                    <div className="border-t border-error-200 bg-error-100 px-4 py-3">
                      <p className="text-sm leading-5 text-error-600">{skippedDoc ? "You skipped this file, so it wasn’t screened." : file?.issue}</p>
                      <ActionButton variant="tertiary" size="sm" className="mt-2" onClick={() => setReq(req === doc.name ? "" : doc.name)}>
                        {req === doc.name ? "Hide all requirements" : "See all requirements for this file"}
                      </ActionButton>
                      {req === doc.name ? <ReqBlock name={doc.name} /> : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => setPassedOpen(true)}
              className="flex items-center gap-3 rounded-[var(--radius-xl)] border border-grey-100 px-4 py-3 text-left"
            >
              <span className="rounded-full bg-success-100 px-2 py-0.5 text-xs leading-4 font-bold text-success-800">Passed</span>
              <span className="flex-1 text-sm leading-[18px] font-bold text-black">{Math.max(docs.length - issues.length, 0)} documents passed screening</span>
              <span className="text-sm leading-[18px] font-bold text-purple-600">Show</span>
            </button>
          </div>
          <div className="flex flex-col gap-3 bg-grey-800 px-5 py-4 text-white tablet:flex-row tablet:items-center tablet:px-8">
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-[18px] font-bold">
                {issues.every((doc) => v54Attachment(attachments, doc.name) && !v54Attachment(attachments, doc.name)?.issue && !skipped.includes(doc.name))
                  ? "Ready to screen again"
                  : `Upload the ${issues.length} fixed file${issues.length === 1 ? "" : "s"}, then screen again`}
              </p>
              <p className="text-xs leading-4 text-grey-200">Only the files you changed get checked again.</p>
            </div>
            <ActionButton
              variant="secondary"
              size="md"
              disabled={
                !canWrite ||
                issues.some((doc) => skipped.includes(doc.name) || !v54Attachment(attachments, doc.name) || Boolean(v54Attachment(attachments, doc.name)?.issue))
              }
              onClick={() => {
                writeV28Screen(unit.id, work.id, { result: "idle", runs: screen.runs });
                onStep("screen");
              }}
            >
              Screen again
            </ActionButton>
          </div>
        </>
      ) : null}

      {samples ? <SamplesModal doc={sampleRow(samples)} onClose={() => setSamples(null)} /> : null}
      {passedOpen ? (
        <TempoModal onClose={() => setPassedOpen(false)} titleId="v54-passed" title="Passed screening">
          <ul className="list-disc pl-5">
            {docs
              .filter((doc) => !issues.some((issue) => issue.name === doc.name))
              .map((doc) => (
                <li key={doc.name} className="text-sm leading-5 text-black">
                  {doc.name}
                </li>
              ))}
          </ul>
        </TempoModal>
      ) : null}
    </article>
  );
}

function UploadRow({
  doc,
  note,
  file,
  skipped,
  open,
  canWrite,
  onReq,
  onSample,
  onUpload,
  onSkip,
  onUnskip,
}: {
  doc: V53Doc;
  note: string;
  file?: string;
  skipped: boolean;
  open: boolean;
  canWrite: boolean;
  onReq: () => void;
  onSample: () => void;
  onUpload: () => void;
  onSkip: () => void;
  onUnskip: () => void;
}) {
  return (
    <div className="mt-2 overflow-hidden rounded-[var(--radius-xl)] border border-grey-100 bg-white">
      <div className="flex flex-wrap items-center gap-3 px-3 py-2.5">
        <Glyph src={fileIcon} className="size-5 text-purple-600" />
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-[18px] font-bold text-black">{doc.name}</p>
          <p className="text-xs leading-4 text-grey-600">{note}</p>
        </div>
        <ActionButton variant="tertiary" size="sm" iconEnd={<Glyph src={open ? caretUp : caretDown} />} onClick={onReq}>
          {open ? "Hide requirements" : "Requirements"}
        </ActionButton>
        {file ? (
          <>
            <span className="rounded-[var(--radius-md)] bg-grey-50 px-2 py-1 text-xs leading-4 text-grey-600">{file}</span>
            <span className="rounded-full bg-success-100 px-2 py-0.5 text-xs leading-4 font-bold text-success-800">Uploaded</span>
            {canWrite ? (
              <ActionButton variant="tertiary" size="sm" onClick={onUpload}>
                Replace
              </ActionButton>
            ) : null}
          </>
        ) : skipped ? (
          <>
            <span className="rounded-full bg-grey-100 px-2 py-0.5 text-xs leading-4 font-bold text-grey-600">Skipped for now</span>
            {canWrite ? (
              <ActionButton variant="tertiary" size="sm" onClick={onUnskip}>
                Undo
              </ActionButton>
            ) : null}
          </>
        ) : (
          <>
            <ActionButton variant="tertiary" size="sm" iconStart={<Glyph src={sampleIcon} />} onClick={onSample}>
              Samples
            </ActionButton>
            {canWrite ? (
              <>
                <ActionButton variant="tertiary" size="sm" onClick={onSkip}>
                  Skip for now
                </ActionButton>
                <ActionButton variant="secondary" size="sm" onClick={onUpload}>
                  Upload
                </ActionButton>
              </>
            ) : null}
          </>
        )}
      </div>
      {open ? <ReqBlock name={doc.name} /> : null}
    </div>
  );
}

function ReqBlock({ name }: { name: string }) {
  const screen = v37DocumentScreen(name);
  return (
    <div className="border-t border-grey-100 bg-purple-100/40 px-4 py-3">
      <p className="text-xs leading-4 font-bold text-grey-600">Your file must</p>
      <ul className="mt-2 list-disc pl-5">
        {screen.requirements.map((line) => (
          <li key={line} className="text-sm leading-5 text-black">
            {line}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs leading-4 text-grey-600">Formats: {screen.formats}</p>
    </div>
  );
}

function ApplyPage({
  docs,
  permits,
  attachments,
  skipped,
  passed,
  unit,
  work,
  screenNote,
  onGo,
  onFix,
  openPermit,
  setOpenPermit,
}: {
  docs: V53Doc[];
  permits: string[];
  attachments: ReturnType<typeof readV28Attachments>;
  skipped: string[];
  passed: boolean;
  unit: Unit;
  work: V26Work;
  screenNote: string;
  onGo: (stage: V54Stage) => void;
  onFix: () => void;
  openPermit: string;
  setOpenPermit: (permit: string) => void;
}) {
  const groups = v54Groups(permits, docs);
  return (
    <article className="overflow-hidden rounded-[var(--radius-xl)] border border-grey-100 bg-white">
      <header className="px-5 pt-6 tablet:px-8">
        <ActionButton variant="tertiary" size="sm" onClick={() => onGo("results")}>
          ← Back to results
        </ActionButton>
        <h2 className="mt-2 text-xl leading-6 font-bold text-black">Apply in OneCalendar</h2>
        <p className="mt-1 text-sm leading-[18px] text-grey-600">TeMPo can’t submit for you. Here’s how to take your screened files across to OneCalendar.</p>
        <div className="mt-4">
          <V54Journey
            current="apply"
            screenNote={screenNote}
            applyNote={passed ? "Ready to take your files across" : "After your documents pass"}
            passed={passed}
            onGo={onGo}
          />
        </div>
      </header>
      {!passed ? (
        <div className="px-5 pt-4 tablet:px-8">
          <Banner
            tone="warning"
            title="Your documents haven’t passed screening yet"
            action={
              <ActionButton variant="primary" size="sm" onClick={onFix}>
                {screenNote.includes("fix") ? "Fix documents" : "Go to screening"}
              </ActionButton>
            }
          >
            You can read the steps now; the download unlocks once everything passes.
          </Banner>
        </div>
      ) : null}
      <ol className="px-5 py-2 tablet:px-8">
        <li className={cn("flex flex-col gap-3 border-b border-grey-100 py-4 tablet:flex-row tablet:items-center", !passed && "opacity-50")}>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">1</span>
          <div className="min-w-0 flex-1">
            <p className="text-base leading-5 font-bold text-black">Download your screened package</p>
            <p className="mt-1 text-sm leading-[18px] text-grey-600">All {docs.length} screened files in one folder per sub-permit, plus a screening summary for the approvers.</p>
          </div>
          <ActionButton
            variant="primary"
            size="md"
            disabled={!passed}
            iconStart={<Glyph src={downloadIcon} />}
            onClick={() =>
              downloadV31PermitZip({
                unitNo: unit.unitNo,
                workTitle: work.title,
                files: docs
                  .map((doc) => {
                    const file = v54Attachment(attachments, doc.name);
                    return file ? { permit: v53DocPermit(doc, permits) ?? "Every permit", fileName: file.fileName } : null;
                  })
                  .filter((row): row is { permit: string; fileName: string } => Boolean(row)),
              })
            }
          >
            Download ZIP
          </ActionButton>
        </li>
        <li className="flex flex-col gap-3 border-b border-grey-100 py-4 tablet:flex-row tablet:items-center">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">2</span>
          <div className="min-w-0 flex-1">
            <p className="text-base leading-5 font-bold text-black">In OneCalendar, open a Tenancy Work Permit project and add {permits.length === 1 ? "this sub-permit" : `these ${permits.length} sub-permits`}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {permits.map((permit) => (
                <span key={permit} className="rounded-full bg-purple-100 px-2.5 py-1 text-xs leading-4 font-bold text-purple-700">
                  {permit}
                </span>
              ))}
            </div>
          </div>
          <ActionButton
            variant="secondary"
            size="md"
            onClick={() => window.open("https://onecalendar.changiairport.com", "_blank", "noopener,noreferrer")}
          >
            Open OneCalendar
          </ActionButton>
        </li>
        <li className={cn("border-b border-grey-100 py-4", !passed && "opacity-50")}>
          <div className="flex gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">3</span>
            <div className="min-w-0 flex-1">
              <p className="text-base leading-5 font-bold text-black">Upload these files into each sub-permit</p>
              <p className="mt-1 text-sm leading-[18px] text-grey-600">The same files you screened. Shared files go into every sub-permit.</p>
              <div className="mt-3 flex flex-col gap-2">
                {groups.map((group) => {
                  const rows = [...group.shared, ...group.docs];
                  const open = openPermit === group.permit;
                  return (
                    <div key={group.permit} className="overflow-hidden rounded-[var(--radius-xl)] border border-grey-100">
                      <button type="button" className="flex w-full items-center gap-3 bg-grey-50 px-4 py-2.5 text-left" onClick={() => setOpenPermit(open ? "" : group.permit)}>
                        <span className="flex-1 text-sm leading-[18px] font-bold text-black">{group.permit}</span>
                        <span className="text-xs leading-4 font-bold text-grey-600">{rows.length} files</span>
                        <Glyph src={open ? caretUp : caretDown} />
                      </button>
                      {open
                        ? rows.map((doc) => {
                            const file = v54Attachment(attachments, doc.name);
                            return (
                              <div key={doc.name} className="flex items-center gap-3 border-t border-grey-100 px-4 py-2">
                                <Glyph src={fileIcon} className="size-4 text-purple-600" />
                                <span className="flex-1 text-sm leading-[18px] text-black">{doc.name}</span>
                                <span className="text-xs leading-4 text-grey-600">{file && !skipped.includes(doc.name) ? file.fileName : "Not uploaded yet"}</span>
                              </div>
                            );
                          })
                        : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </li>
        <li className="flex gap-3 py-4">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">4</span>
          <div>
            <p className="text-base leading-5 font-bold text-black">Wait for CAG’s decision in OneCalendar</p>
            <p className="mt-1 text-sm leading-[18px] text-grey-600">Approval happens there, and TeMPo doesn’t see it. If CAG asks for changes, fix the file, screen it again here, then upload it again in OneCalendar.</p>
          </div>
        </li>
      </ol>
    </article>
  );
}
