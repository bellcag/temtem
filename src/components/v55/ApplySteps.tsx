import { useId, useState, type ReactNode } from "react";
import { ArrowRight, ChevronDown, Download, ExternalLink } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import type { Role } from "@/lib/app-state";
import type { QuizState } from "@/lib/process-planned-works-quiz";
import type { Unit } from "@/lib/tenancy-data";
import { v53Checks } from "@/lib/process-v53-checks";
import { v55GuidelineTotal, V55_PROJECT_FOLDER, type V55ApplyGroup, type V55Section } from "@/lib/process-v55-apply";
import { useV53Obligations } from "@/components/v53/Obligations";
import { AttributeChip } from "@/components/dls/Chip";
import { cn } from "@/lib/utils";
import calendarIcon from "@/assets/figma/calendar.svg";
import fileIcon from "@/assets/figma/file-outline.svg";
import writeFormsIcon from "@/assets/figma/write-forms.svg";
import guidelinesIcon from "@/assets/figma/story-read-outline.svg";
import permitFileIcon from "@/assets/figma/permit-file.svg";

const FOCUS = "focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]";
const BUTTON = cn(
  "inline-flex h-10 w-fit shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] px-[var(--spacing-16)] text-sm leading-[18px] font-bold",
  FOCUS,
);

/** v55: what to do in OneCalendar once every document has passed, then what still applies while waiting. */
export function V55ApplySteps({
  groups,
  permits,
  quiz,
  unit,
  role,
  workId,
  onDownloadZip,
}: {
  groups: V55ApplyGroup[];
  permits: string[];
  quiz: QuizState;
  unit: Unit;
  role: Role;
  workId: string;
  onDownloadZip: () => void;
}) {
  const [open, setOpen] = useState<string[]>([V55_PROJECT_FOLDER]);
  const baseId = useId();
  const pathname = useLocation().pathname;
  const checks = v53Checks(quiz, unit, role);
  const guidelines = v55GuidelineTotal(useV53Obligations(), quiz, unit, permits);
  const fileCount = new Set(groups.flatMap((group) => group.files.map((file) => file.name))).size;
  const hasShared = groups.length > 1 && groups.some((group) => group.files.some((file) => file.shared));
  const sectionHref = (section: V55Section) =>
    `${pathname}?${new URLSearchParams({ work: workId, tab: "answers", result: "scope", section })}`;

  return (
    <div className="rounded-[var(--radius-xl)] border border-grey-100 bg-white p-4 tablet:p-6">
      <h3 className="text-base leading-5 font-bold text-black">Apply in OneCalendar</h3>
      <p className="mt-1 text-sm leading-[18px] text-grey-600">
        {role === "contractor"
          ? "TeMPo can’t submit for you. Here’s how to take your screened files across to OneCalendar."
          : `${role === "tenant" ? "Your" : "The"} contractor takes the screened files across to OneCalendar. These are the steps.`}
      </p>
      <ol className="mt-4 flex flex-col">
        <Step
          n={1}
          title="Download your screened package"
          body={`${fileCount === 1 ? "Your screened file" : `All ${fileCount} screened files`} in one folder for the project and one for each permit, plus a screening summary for the approvers.`}
          action={
            <button
              type="button"
              onClick={onDownloadZip}
              className={cn(BUTTON, "bg-purple-600 text-white hover:bg-purple-700")}
            >
              <Download className="size-4" aria-hidden />
              Download ZIP
            </button>
          }
        />
        <Step
          n={2}
          title={`In OneCalendar, open a Tenancy Work Permit project and add ${permits.length === 1 ? "this permit" : `these ${permits.length} permits`}`}
          action={
            <a
              href="https://onecalendar.changiairport.com"
              target="_blank"
              rel="noreferrer"
              className={cn(BUTTON, "border border-grey-200 bg-white text-black hover:bg-grey-50")}
            >
              Open OneCalendar
              <ExternalLink className="size-4" aria-hidden />
            </a>
          }
        >
          <ul className="mt-2 flex flex-wrap gap-2">
            {permits.map((permit) => (
              <li key={permit} className="flex max-w-full">
                <AttributeChip>{permit}</AttributeChip>
              </li>
            ))}
          </ul>
        </Step>
        <Step
          n={3}
          title="Upload these files in OneCalendar"
          body={`The same files you screened. Start with the project’s Basic Details, then open each permit.${hasShared ? " Shared files go into Basic Details and every permit." : ""}`}
        />
      </ol>
      <div className="flex flex-col gap-3 tablet:pl-9">
        {groups.map((group, index) => {
          const key = group.permit ?? V55_PROJECT_FOLDER;
          const shown = open.includes(key);
          const panelId = `${baseId}-${index}`;
          return (
            <div key={key} className="overflow-hidden rounded-[var(--radius-md)] border border-grey-100 bg-grey-25">
              <button
                type="button"
                aria-expanded={shown}
                aria-controls={panelId}
                onClick={() =>
                  setOpen((list) => (shown ? list.filter((name) => name !== key) : [...list, key]))
                }
                className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-grey-50 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--color-purple-600)]"
              >
                <IconDisc src={permitFileIcon} />
                <span className="min-w-0 flex-1 text-sm leading-[18px] font-bold text-black">
                  {group.permit ?? "Basic Details"}
                  <span className="ml-1.5 whitespace-nowrap text-grey-700">
                    · {group.files.length} {group.files.length === 1 ? "file" : "files"}
                  </span>
                </span>
                <ChevronDown className={cn("size-4 shrink-0 text-grey-700", shown && "rotate-180")} aria-hidden />
              </button>
              <ul id={panelId} hidden={!shown}>
                {group.files.map((file) => (
                  <li
                    key={file.name}
                    className="flex flex-col gap-1.5 border-t border-grey-100 bg-white px-4 py-3 tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-6"
                  >
                    <span className="flex min-w-0 flex-wrap items-center gap-2 text-sm leading-[18px] font-bold text-black tablet:flex-1">
                      {file.name}
                      {file.shared && hasShared ? (
                        <span className="flex h-[22px] w-fit shrink-0 items-center rounded-full bg-blue-200 px-2 text-xs leading-4 font-bold text-blue-700">
                          Shared
                        </span>
                      ) : null}
                    </span>
                    <span className="flex min-w-0 items-center gap-1.5 text-sm leading-[18px] text-grey-700 tablet:max-w-[45%]">
                      <img src={fileIcon} alt="" className="size-4 shrink-0" />
                      <span className="min-w-0 truncate" title={file.fileName}>
                        {file.fileName}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-6 border-t border-grey-100 pt-6">
        <h3 className="text-base leading-5 font-bold text-black">What’s Next</h3>
        <div className="mt-3 flex items-start gap-3 rounded-[var(--radius-md)] border border-purple-200 bg-purple-100 p-4">
          <IconDisc src={calendarIcon} />
          <div className="min-w-0">
            <p className="text-sm leading-[18px] font-bold text-black">Wait for CAG’s decision in OneCalendar</p>
            <p className="mt-1 text-sm leading-[18px] text-grey-700">
              CAG reviews and approves your application there. If they ask for changes, fix the file, screen it again
              here, then re-upload it in OneCalendar.
            </p>
          </div>
        </div>
        <p className="mt-6 text-sm leading-[18px] font-bold text-black">While you wait, these still apply</p>
        <div className="mt-3 grid gap-3 tablet:grid-cols-2">
          {checks.length > 0 ? (
            <Tile
              to={sectionHref("approvals")}
              icon={writeFormsIcon}
              title={`${checks.length} ${checks.length === 1 ? "approval" : "approvals"} to arrange`}
              note="To arrange before opening"
            />
          ) : null}
          {guidelines === 0 ? null : (
            <Tile
              to={sectionHref("guidelines")}
              icon={guidelinesIcon}
              title={guidelines === null ? "Guidelines" : `${guidelines} ${guidelines === 1 ? "guideline" : "guidelines"}`}
              note="To follow on site"
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Step({
  n,
  title,
  body,
  action,
  children,
}: {
  n: number;
  title: string;
  body?: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li className="flex flex-col gap-3 border-t border-grey-100 py-4 first:border-t-0 first:pt-0 tablet:flex-row tablet:items-start tablet:justify-between tablet:gap-6">
      <div className="flex min-w-0 gap-3">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-purple-100 text-xs leading-4 font-bold text-purple-700">
          {n}
        </span>
        <div className="min-w-0 pt-[3px]">
          <p className="text-sm leading-[18px] font-bold text-black">{title}</p>
          {body ? <p className="mt-0.5 text-sm leading-[18px] text-grey-600">{body}</p> : null}
          {children}
        </div>
      </div>
      {action ? <div className="ml-9 shrink-0 tablet:ml-0">{action}</div> : null}
    </li>
  );
}

function IconDisc({ src, tone = "white" }: { src: string; tone?: "white" | "purple" }) {
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full",
        tone === "purple" ? "bg-purple-100" : "bg-white",
      )}
    >
      <img src={src} alt="" className="size-4 object-contain" />
    </span>
  );
}

function Tile({ to, icon, title, note }: { to: string; icon: string; title: string; note: string }) {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-3 rounded-[var(--radius-md)] border border-grey-100 bg-white p-4 hover:border-purple-200 hover:bg-grey-25",
        FOCUS,
      )}
    >
      <IconDisc src={icon} tone="purple" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm leading-[18px] font-bold text-black">{title}</span>
        <span className="mt-0.5 block text-sm leading-[18px] text-grey-600">{note}</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-purple-600" aria-hidden />
    </Link>
  );
}
