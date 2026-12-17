import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { DlsTooltip, DlsTooltipTip } from "@/components/dls/Tooltip";
import { cn } from "@/lib/utils";
import singleProfileIcon from "@/assets/figma/single-profile.svg";
import documentsIcon from "@/assets/figma/documents-outline.svg";
import widgetIcon from "@/assets/figma/widget.svg";
import linkIcon from "@/assets/figma/link.svg";
import fileIcon from "@/assets/figma/file-outline.svg";
import caretUp from "@/assets/figma/caret-up.svg";
import writeForms from "@/assets/figma/write-forms.svg";
import openFolder from "@/assets/figma/open-folder.svg";
import chevronRight from "@/assets/figma/chevron-right.svg";
import { middleCut } from "@/pages/v26-guide-card";
import helpIcon from "@/assets/figma/help-questions.svg";

/** Desktop JourneyStep shows this when the contractor completes the step. */
export const CONTRACTOR_STEP_TIP =
  "The contractor completes this step under the Project Officer’s guidance.";

/** Column J, Officer only. Filter Chip from TeMPo Designs `6612:251156`. */
export const OFFICER_STEP_TIP = "The Project Officer completes this step.";

export function contractorCompletes(lines: string[]) {
  return lines.some((line) => /^(the |your )?contractor\b/i.test(line.trim()));
}

function Mask({ src, className }: { src: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block shrink-0 bg-current", className)}
      style={{
        WebkitMaskImage: `url("${src}")`,
        maskImage: `url("${src}")`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
      }}
    />
  );
}

function SystemChip({ label, href }: { label: string; href?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const check = () => setOverflow(node.scrollWidth > node.clientWidth + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(node);
    return () => observer.disconnect();
  }, [label]);
  const className =
    "inline-flex h-7 min-w-0 max-w-full items-center gap-1 rounded-full border border-grey-100 bg-grey-25 px-2 text-xs leading-4 font-bold text-purple-700 hover:bg-purple-100 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]";
  const body = (
    <>
      <Mask src={linkIcon} className="size-3" />
      <span ref={ref} className="truncate">
        {label}
      </span>
    </>
  );
  const chip = href ? (
    href.startsWith("http") ? (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {body}
      </a>
    ) : (
      <Link to={href} className={className}>
        {body}
      </Link>
    )
  ) : (
    <span className={className}>{body}</span>
  );
  return overflow ? <HoverTip tip={label}>{chip}</HoverTip> : chip;
}

function DocumentChip({ label, href }: { label: string; href?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const check = () => setOverflow(node.scrollWidth > node.clientWidth + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(node);
    return () => observer.disconnect();
  }, [label]);
  const body = (
    <>
      <Mask src={fileIcon} className="size-3" />
      <span ref={ref} className="truncate">
        {label}
      </span>
    </>
  );
  const chip = href ? (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-7 min-w-0 max-w-full items-center gap-1 rounded-full border border-grey-100 bg-grey-25 px-2 text-xs leading-4 font-bold text-purple-700 hover:bg-purple-100 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
    >
      {body}
    </a>
  ) : (
    <span
      aria-disabled="true"
      className="inline-flex h-7 min-w-0 max-w-full cursor-default items-center gap-1 rounded-full border border-grey-200 bg-grey-50 px-2 text-xs leading-4 font-bold text-grey-400"
    >
      {body}
    </span>
  );
  return overflow ? <HoverTip tip={label}>{chip}</HoverTip> : chip;
}

function HoverTip({ tip, children }: { tip: string; children: ReactNode }) {
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return (
    <span
      ref={ref}
      className="relative inline-flex w-fit max-w-full self-start"
      onMouseEnter={() => {
        if (!mobile) setOpen(true);
      }}
      onMouseLeave={() => {
        if (!mobile) setOpen(false);
      }}
      onFocus={() => {
        if (!mobile) setOpen(true);
      }}
      onBlur={() => {
        if (!mobile) setOpen(false);
      }}
      onClick={() => {
        if (mobile) setOpen((on) => !on);
      }}
    >
      {children}
      <DlsTooltip id={id} open={open} anchorRef={ref} mode="dark">
        {tip}
      </DlsTooltip>
    </span>
  );
}

/** Same 32-character middle cut as the document chips. The full sentence stays on the tip. */
function TimingChip({ text }: { text: string }) {
  const shown = middleCut(text);
  const chip = (
    <span className="inline-flex h-[30px] w-fit max-w-full items-center rounded-full bg-info-bg px-2.5 text-sm leading-[18px] font-bold whitespace-nowrap text-black">
      {shown}
    </span>
  );
  return shown === text ? chip : <HoverTip tip={text}>{chip}</HoverTip>;
}

/** Phone banner. The screen starts open, caret up. The Expand Icon hides the lines and the actions. */
function PhoneBanner({
  ahead,
  href,
  label,
  title,
  hint,
}: {
  ahead?: ReactNode;
  href?: string;
  label: string;
  title?: string;
  hint?: string;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex flex-col gap-6 rounded-[var(--radius-xl)] bg-[#f4f7fc] px-6 py-4 tablet:hidden">
      <div className="flex items-start justify-between">
        <Mask src={openFolder} className="size-6 text-grey-700" />
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Collapse banner" : "Expand banner"}
          onClick={() => setOpen((on) => !on)}
          className="grid size-6 place-items-center text-grey-700"
        >
          <span className="inline-flex" style={{ transform: open ? "none" : "rotate(180deg)" }}>
            <Mask src={caretUp} className="h-[7px] w-3" />
          </span>
        </button>
      </div>
      <div className="flex flex-col gap-1.5 text-sm leading-[18px] text-grey-700">
        <p className="font-bold">{title || "Applying For Renovation Permit"}</p>
        {open ? (
          <p>
            {hint || "Answer a few questions about the work. We tell you which permits and files you need, then check your files before you submit."}
          </p>
        ) : null}
      </div>
      {open ? (
        <div className="flex flex-col items-start gap-3">
            {ahead}
            {href ? (
              <Link
                to={href}
                className="inline-flex h-9 items-center gap-1 rounded-[var(--radius-md)] bg-purple-600 px-3 text-sm leading-[18px] font-bold text-white hover:bg-purple-700"
              >
                {label}
                <span className="grid size-5 place-items-center">
                  <Mask src={chevronRight} className="h-3 w-[15px] text-white" />
                </span>
              </Link>
            ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** Filter Chip, md. Hover or tap opens the dark tooltip, `6207:166480`. */
function ProjectOfficerStepChip() {
  const tipId = useId();
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [finePointer, setFinePointer] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return (
    <button
      ref={anchorRef}
      type="button"
      aria-expanded={open}
      aria-describedby={open ? tipId : undefined}
      onClick={(event) => {
        event.stopPropagation();
        if (!finePointer) setOpen((on) => !on);
      }}
      onMouseEnter={() => {
        if (finePointer) setOpen(true);
      }}
      onMouseLeave={() => {
        if (finePointer) setOpen(false);
      }}
      onFocus={() => {
        if (finePointer) setOpen(true);
      }}
      onBlur={() => {
        if (finePointer) setOpen(false);
      }}
      className="inline-flex h-[30px] items-center gap-0.5 rounded-full border border-grey-100 bg-grey-25 px-2.5 text-sm leading-[18px] font-bold text-grey-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
    >
      <Mask src={helpIcon} className="size-4" />
      Project Officer Step
      <DlsTooltip id={tipId} open={open} side="top" anchorRef={anchorRef}>
        {OFFICER_STEP_TIP}
      </DlsTooltip>
    </button>
  );
}

/**
 * `_Components/TenancyJourney/JourneyStep`.
 * Desktop `6218:166949` and mobile `6220:166991`.
 * v52 paints Documents from column V, between People and Systems.
 * Lead, timing note, steps label, and works door stay hidden.
 * Contractor chip is desktop only.
 * v52 Officer only steps show the Project Officer Step chip.
 */
export function JourneyStepV50({
  stepNo,
  title,
  lines,
  people,
  documents = [],
  systems,
  timing,
  conditions = [],
  banner,
  ahead,
  officerStep = false,
  contractorStep = true,
}: {
  stepNo: number;
  title: string;
  lines: string[];
  people: string[];
  /** Column V. v52 only; v50 leaves this empty. href is set only when the library has a web address. */
  documents?: { label: string; href?: string }[];
  systems: { label: string; href?: string }[];
  timing?: string;
  conditions?: { label: string; tip: string }[];
  banner?: { title?: string; hint: string; label: string; href?: string; phoneTitle?: string; phoneHint?: string };
  ahead?: ReactNode;
  officerStep?: boolean;
  /** v50 paints this from a contractor-led bullet. v52 leaves it off. */
  contractorStep?: boolean;
}) {
  const showContractor = contractorStep && !officerStep && contractorCompletes(lines);
  return (
    <article className="relative flex min-w-0 flex-col gap-6 px-6 py-6 tablet:px-8 tablet:py-6">
      {officerStep ? (
        <div className="flex justify-end tablet:absolute tablet:top-6 tablet:right-8">
          <ProjectOfficerStepChip />
        </div>
      ) : showContractor ? (
        <span className="absolute top-0 right-0 hidden h-[30px] items-center gap-1 tablet:inline-flex">
          <span className="text-xs leading-4 font-bold text-grey-700">Contractor Step</span>
          <DlsTooltipTip label="Contractor Step" text={CONTRACTOR_STEP_TIP} />
        </span>
      ) : null}
      <div className={cn("flex min-w-0 items-center gap-2", officerStep ? "tablet:pr-44" : showContractor ? "tablet:pr-36" : undefined)}>
        <span className="grid size-6 shrink-0 place-items-center rounded-full border border-grey-300 text-xs leading-4 text-grey-600 tablet:size-8 tablet:text-sm tablet:leading-[18px]">
          {stepNo}
        </span>
        <h3 className="min-w-0 text-lg leading-[22px] font-bold text-black">{title}</h3>
      </div>
      {timing ? (
        <TimingChip text={timing} />
      ) : null}
      <div className="flex min-w-0 flex-col gap-6 tablet:grid tablet:grid-cols-[minmax(0,1fr)_1px_20rem] tablet:items-start tablet:gap-x-6">
        {lines.length > 0 ? (
          <ul className="flex min-w-0 flex-col gap-3">
            {lines.map((line) => (
              <li key={line} className="flex min-w-0 gap-2 text-sm leading-[18px] text-black tablet:text-base tablet:leading-5">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-grey-600" />
                <span className="min-w-0">{line}</span>
              </li>
            ))}
          </ul>
        ) : (
          <span />
        )}
        <span aria-hidden className="h-px w-full bg-grey-100 tablet:h-auto tablet:w-px tablet:self-stretch" />
        <div className="flex min-w-0 flex-col gap-6">
          {people.length > 0 ? (
            <div className="flex flex-col gap-2">
              <h4 className="flex items-center gap-1.5 text-sm leading-[18px] font-bold text-grey-700">
                <Mask src={singleProfileIcon} className="size-4" />
                People Involved
              </h4>
              <ul className="flex flex-wrap gap-2" aria-label="People Involved">
                {people.map((name) => (
                  <li key={name}>
                    <span className="inline-flex h-[18px] max-w-full items-center rounded-[var(--radius-sm)] bg-grey-100 px-1.5 text-[11px] leading-[14px] font-bold text-grey-700">
                      {name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {documents.length > 0 ? (
            <div className="flex flex-col gap-2">
              <h4 className="flex items-center gap-1.5 text-sm leading-[18px] font-bold text-grey-700">
                <Mask src={documentsIcon} className="size-4" />
                Documents
              </h4>
              <ul className="flex flex-wrap gap-2" aria-label="Documents">
                {documents.map((doc) => (
                  <li key={doc.label} className="max-w-full">
                    <DocumentChip label={doc.label} href={doc.href} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {systems.length > 0 ? (
            <div className="flex flex-col gap-2">
              <h4 className="flex items-center gap-1.5 text-sm leading-[18px] font-bold text-grey-700">
                <Mask src={widgetIcon} className="size-4" />
                Systems
              </h4>
              <ul className="flex flex-wrap gap-2" aria-label="Systems">
                {systems.map((system) => (
                  <li key={system.label}>
                    <SystemChip label={system.label} href={system.href} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
      {banner ? (
        <>
          <div className="hidden min-w-0 items-center gap-4 rounded-[var(--radius-xl)] bg-info-bg px-6 py-4 tablet:flex">
            <Mask src={writeForms} className="size-6 text-black" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {banner.title ? (
                <p className="truncate text-base leading-5 font-bold text-black">{banner.title}</p>
              ) : null}
              <p className="truncate text-sm leading-5 text-grey-700">{banner.hint}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {ahead}
              {banner.href ? (
                <Link
                  to={banner.href}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-purple-300 bg-white px-3 text-sm leading-[18px] font-bold text-purple-700 hover:bg-purple-50"
                >
                  {banner.label === "Open Projects" ? "Open Project" : banner.label}
                  <Mask src={chevronRight} className="size-4" />
                </Link>
              ) : null}
            </div>
          </div>
          <PhoneBanner ahead={ahead} href={banner.href} label={banner.label} title={banner.phoneTitle} hint={banner.phoneHint} />
        </>
      ) : null}
      {conditions.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Required for">
          {conditions.map((row) => (
            <li key={row.label}>
              <span className="inline-flex h-[30px] items-center text-xs leading-4 font-bold tracking-[0.04em] text-grey-600 uppercase">
                {row.label}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
