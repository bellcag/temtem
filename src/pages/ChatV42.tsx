import { Fragment, cloneElement, isValidElement, type ButtonHTMLAttributes, type ReactElement, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FilterChip } from "@/components/dls/Chip";
import { DlsTable, DlsTableBody, DlsTableHead, DlsTd, DlsTh, DlsTr } from "@/components/dls/Table";
import { DlsTooltip } from "@/components/dls/Tooltip";
import { SearchField } from "@/components/dls/SearchField";
import { SearchSelect } from "@/components/dls/SearchSelect";
import { useApp } from "@/lib/app-state";
import { DOCUMENTS, type DocItem, type Unit } from "@/lib/tenancy-data";
import { cn } from "@/lib/utils";
import { cutWorksHref, isV43Path, isV44Path, isV45Path, isV46Path, isV47Path, isV48Path, isV49Path, isV52Path, isV53Path, isV54Path, isV55Path, usesV50Cut } from "@/lib/process-v31-preview";
import { answerAsk, clarifyStep, clarifySteps, ESCALATE, ESCALATE_SOURCED, NEXT_PROMPTS, TOPICS_LEAD, TOPICS_NEXT, NOT_FOUND_NEXT, replyPlain, REPORT_REASONS, shortDocument, stripCites, thinkingMs, type AskBlock, type AskClarify, type AskLayout, type AskReply, type AskReport } from "@/lib/ask-next";
import { DlsCheckboxModal, MODAL_BUTTON, ModalActions, SendTeamDialog, TempoModal } from "@/components/dls/SheetFrame";
import { Banner } from "@/components/dls/Banner";
import { V41_OFFICER_UNITS, v41UnitLabel } from "@/lib/v41-officer-units";
import chatIllustration from "@/assets/figma/illustration-chat.svg";
import searchIllustration from "@/assets/figma/illustration-search.svg";
import sourcesIllustration from "@/assets/figma/illustration-sources.svg";
import searchIcon from "@/assets/figma/search.svg";
import towerIcon from "@/assets/figma/icon-control-tower.svg";
import sparkleIcon from "@/assets/figma/icon-ai-sparkle.svg";
import thinkingSparkles from "@/assets/figma/ce-sparkles.svg";
import thinkingCaretDown from "@/assets/figma/ce-caret-down.svg";
import thinkingCaretRight from "@/assets/figma/ce-caret-right.svg";
import thinkingDot from "@/assets/figma/ce-hollow-dot.svg";
function SidebarToggleIcon({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden className={cn("size-5 shrink-0", flip && "-scale-x-100", className)}>
      <path transform="translate(1.67 1.67) scale(0.833)" d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM8 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H8V18ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H6V2H3Z" />
    </svg>
  );
}

function NavPlusIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={cn("size-5 shrink-0", className)}>
      <path fill="currentColor" d="M10.75 4.25a.75.75 0 0 0-1.5 0V9.5H4.25a.75.75 0 0 0 0 1.5H9.25v5.25a.75.75 0 0 0 1.5 0V11h5a.75.75 0 0 0 0-1.5h-5V4.25Z" />
    </svg>
  );
}

function NavFolderIcon({ className }: { className?: string }) {
  return <img src={singleFolderIcon} alt="" className={cn("size-5 shrink-0", className)} />;
}
import closeIcon from "@/assets/figma/close.svg";
import { ActionButton, ActionButtonIcon, IconFullRoundedButton, IconSemiMonoButton, IconSemiPrimaryButton } from "@/components/dls/ActionButton";
import { DlsCheckbox } from "@/components/dls/Checkbox";
import plus16Icon from "@/assets/figma/plus-16.svg";
import file20Icon from "@/assets/figma/file-20.svg";
import moreVertical20Icon from "@/assets/figma/more-vertical-20.svg";
import { TempoLogo } from "@/components/TempoLogo";
import editIcon from "@/assets/figma/edit.svg";
import refreshRestartIcon from "@/assets/figma/refresh-restart.svg";
import actionCopyIcon from "@/assets/figma/action-copy.svg";
import actionVolumeIcon from "@/assets/figma/action-volume.svg";
import actionRefreshIcon from "@/assets/figma/action-refresh.svg";
import arrowTopIcon from "@/assets/figma/arrow-top-icon.svg";
import stopActionIcon from "@/assets/figma/stop-action.svg";
import tickIcon from "@/assets/figma/tick-icon.svg";
import closeGlyph from "@/assets/figma/close-icon.svg";
import xClose from "@/assets/figma/x-close.svg";
import historyIcon from "@/assets/figma/history.svg";
import fileOutlineIcon from "@/assets/figma/file-outline.svg";
import singleFolderIcon from "@/assets/figma/single-folder.svg";
import fileSearchIcon from "@/assets/figma/file-search.svg";
import sidebarToggleGlyph from "@/assets/figma/sidebar-toggle-icon.svg";
import exclamationAlertIcon from "@/assets/figma/exclamation-alert.svg";
import deleteBinIcon from "@/assets/figma/delete-bin.svg";
import flagOutline from "@/assets/figma/flag-outline.svg";
import flagSolid from "@/assets/figma/flag-solid.svg";
import thumbsUpOutline from "@/assets/figma/thumbs-up-outline.svg";
import thumbsUpSolid from "@/assets/figma/thumbs-up-solid.svg";
import thumbsDownOutline from "@/assets/figma/thumbs-down-outline.svg";
import thumbsDownSolid from "@/assets/figma/thumbs-down-solid.svg";
import { RowMenu } from "@/components/dls/RowMenu";
import { DocumentPreviewDrawer } from "@/components/DocumentPreviewDrawer";
import { PROJECT_OFFICER } from "@/lib/portal-contacts";

const V42_THREADS_KEY = "tempo:v42-chats";
const V43_THREADS_KEY = "tempo:v43-chats";
const V43_INSPECTOR_KEY = "tempo:v43-search-inspector";
const V43_LIST_KEY = "tempo:v43-chat-list";
const V44_THREADS_KEY = "tempo:v44-chats";
const V44_INSPECTOR_KEY = "tempo:v44-search-inspector";
const V44_LIST_KEY = "tempo:v44-chat-list";
const V45_THREADS_KEY = "tempo:v45-chats";
const V45_INSPECTOR_KEY = "tempo:v45-search-inspector";
const V45_LIST_KEY = "tempo:v45-chat-list";
const V46_THREADS_KEY = "tempo:v46-chats";
const V46_INSPECTOR_KEY = "tempo:v46-search-inspector";
const V46_LIST_KEY = "tempo:v46-chat-list";
const V47_THREADS_KEY = "tempo:v47-chats";
const V47_INSPECTOR_KEY = "tempo:v47-search-inspector";
const V47_LIST_KEY = "tempo:v47-chat-list";
const V48_THREADS_KEY = "tempo:v48-chats";
const V48_INSPECTOR_KEY = "tempo:v48-search-inspector";
const V48_LIST_KEY = "tempo:v48-chat-list";
const V50_THREADS_KEY = "tempo:v50-chats";
const V50_INSPECTOR_KEY = "tempo:v50-search-inspector";
const V50_LIST_KEY = "tempo:v50-chat-list";
const V52_THREADS_KEY = "tempo:v52-chats";
const V52_INSPECTOR_KEY = "tempo:v52-search-inspector";
const V52_LIST_KEY = "tempo:v52-chat-list";
const V53_THREADS_KEY = "tempo:v53-chats";
const V53_INSPECTOR_KEY = "tempo:v53-search-inspector";
const V53_LIST_KEY = "tempo:v53-chat-list";
const V54_THREADS_KEY = "tempo:v54-chats";
const V54_INSPECTOR_KEY = "tempo:v54-search-inspector";
const V54_LIST_KEY = "tempo:v54-chat-list";
const V55_THREADS_KEY = "tempo:v55-chats";
const V55_INSPECTOR_KEY = "tempo:v55-search-inspector";
const V55_LIST_KEY = "tempo:v55-chat-list";

type AskCut = "v44" | "v45" | "v46" | "v47" | "v48" | "v49" | "v50" | "v52" | "v53" | "v54" | "v55";

function threadKeys(cut: AskCut) {
  if (cut === "v55") return { threads: V55_THREADS_KEY, list: V55_LIST_KEY, inspector: V55_INSPECTOR_KEY };
  if (cut === "v54") return { threads: V54_THREADS_KEY, list: V54_LIST_KEY, inspector: V54_INSPECTOR_KEY };
  if (cut === "v53") return { threads: V53_THREADS_KEY, list: V53_LIST_KEY, inspector: V53_INSPECTOR_KEY };
  if (cut === "v52") return { threads: V52_THREADS_KEY, list: V52_LIST_KEY, inspector: V52_INSPECTOR_KEY };
  if (cut === "v50") return { threads: V50_THREADS_KEY, list: V50_LIST_KEY, inspector: V50_INSPECTOR_KEY };
  if (cut === "v48" || cut === "v49") return { threads: V48_THREADS_KEY, list: V48_LIST_KEY, inspector: V48_INSPECTOR_KEY };
  if (cut === "v47") return { threads: V47_THREADS_KEY, list: V47_LIST_KEY, inspector: V47_INSPECTOR_KEY };
  if (cut === "v46") return { threads: V46_THREADS_KEY, list: V46_LIST_KEY, inspector: V46_INSPECTOR_KEY };
  if (cut === "v45") return { threads: V45_THREADS_KEY, list: V45_LIST_KEY, inspector: V45_INSPECTOR_KEY };
  return { threads: V44_THREADS_KEY, list: V44_LIST_KEY, inspector: V44_INSPECTOR_KEY };
}

function nextCut(cut: AskCut) {
  return cut === "v46" || cut === "v47" || cut === "v48" || cut === "v49" || cut === "v50" || cut === "v52" || cut === "v53" || cut === "v54" || cut === "v55";
}
const ESCALATION = { name: "Gary Ong", email: "gary.ong@cag.com.sg" };

const ASK_MONTHS_ID = "ask-across-months";

function monthsStamp(monthsBack: number, day: number, hour: number, minute: number) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - monthsBack, day, hour, minute).toISOString();
}

function monthsVisit(text: string, at: string, scope?: AnswerScope, cut?: AskCut, officer = false): Message[] {
  const answerAt = new Date(new Date(at).getTime() + 60_000).toISOString();
  const reply = cut && nextCut(cut) ? answerAsk(text, officer) : replyFor(text, true, scope);
  return [
    { id: `ask-months-u-${at}`, role: "user", text, at },
    { id: `ask-months-a-${at}`, role: "assistant", ...reply, at: answerAt },
  ];
}

/** One chat continued on different days, a few months apart. */
export function seedAskMonths(cut: AskCut) {
  const now = new Date();
  const scope = cut === "v45" ? {} : undefined;
  const prompts = nextCut(cut)
    ? [NEXT_PROMPTS[0].prompt, NEXT_PROMPTS[1].prompt, "Do hot works require a permit?", "What must the risk assessment say about the work location?"]
    : [EXAMPLES[0].prompt, EXAMPLES[2].prompt, EXAMPLES[3].prompt, "Has the lead time for that fire permit changed since we last asked?"];
  const messages = [
    monthsVisit(prompts[0], monthsStamp(3, 12, 9, 14), scope, cut),
    monthsVisit(prompts[1], monthsStamp(2, 4, 15, 40), scope, cut),
    monthsVisit(prompts[2], monthsStamp(1, 18, 11, 5), scope, cut),
    monthsVisit(prompts[3], monthsStamp(0, now.getDate(), now.getHours(), Math.max(0, now.getMinutes() - 12)), scope, cut),
  ].flat();
  const thread: Thread = {
    id: ASK_MONTHS_ID,
    title: threadTitle(prompts[0]),
    unitId: "all",
    mode: "unit",
    terminal: "all",
    zone: "all",
    tenancyType: "all",
    messages,
    updatedAt: messages[messages.length - 1].at ?? new Date().toISOString(),
  };
  const keys = threadKeys(cut);
  const key = keys.threads;
  const listKey = keys.list;
  const rest = loadThreads(key).filter((item) => item.id !== ASK_MONTHS_ID);
  localStorage.setItem(key, JSON.stringify([thread, ...rest]));
  localStorage.setItem(listKey, "shown");
}

/** An off-topic question: the reply points back to what the Document Library covers. */
export function seedAskOffTopic(cut: AskCut) {
  seedOneQuestion(cut, "ask-off-topic", "What's the weather like at T3 today?");
}

/** An on-topic question the Document Library has no answer for: escalates to the Project Officer. */
export function seedAskNotFound(cut: AskCut) {
  const question = nextCut(cut)
    ? "Is there overnight parking near our shop?"
    : "Where can our contractor park overnight during the night works?";
  seedOneQuestion(cut, "ask-not-found", question);
}

export function seedAskClarify(cut: AskCut) {
  seedOneQuestion(cut, "ask-clarify", "What hoarding do I need for the fit-out?");
}

export function seedAskConflict(cut: AskCut) {
  seedOneQuestion(cut, "ask-conflict", "How long do approvals take?");
}

/** One answer that cites the FAQ and the permit documents behind the checklist. */
export function seedAskSources(cut: AskCut) {
  seedOneQuestion(cut, "ask-sources", "What do I submit for design and works-permit approval?");
}

/** One answer with a separate disagreement in each of several documents. */
export function seedAskConflicts(cut: AskCut) {
  seedOneQuestion(cut, "ask-conflicts", "How long do approvals take, are as-built drawings required, and how much notice is needed for loading-bay access?");
}

export const ASK_DLS_STATES_ID = "ask-dls-states";

/** One thread that pins every Chat DLS state for stakeholder walkthroughs. */
const ASK_ANSWER_ID = "ask-answer";

/** A settled answer with its sources, for the Get an answer screen. */
export function seedAskAnswer(cut: AskCut) {
  seedOneQuestion(cut, ASK_ANSWER_ID, "What must a Letter of Indemnity say about the work location?");
}

/** Three saved chats, so Manage chats opens on a list. */
export function seedAskList(cut: AskCut) {
  const now = Date.now();
  const specs = [
    ["ask-list-loi", "What must a Letter of Indemnity say about the work location?"],
    ["ask-list-noisy", "When are noisy works allowed?"],
    ["ask-list-hot", "Do hot works need a permit?"],
  ] as const;
  const threads: Thread[] = specs.map(([id, text], index) => {
    const at = new Date(now - (index + 1) * 3_600_000).toISOString();
    const messages = monthsVisit(text, at, undefined, cut);
    return {
      id,
      title: threadTitle(text),
      unitId: "all",
      mode: "unit",
      terminal: "all",
      zone: "all",
      tenancyType: "all",
      messages,
      updatedAt: messages[messages.length - 1].at ?? at,
    };
  });
  const keys = threadKeys(cut);
  localStorage.setItem(keys.threads, JSON.stringify(threads));
  localStorage.setItem(keys.list, "shown");
}

export function seedAskDlsStates(cut: AskCut) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(12, 25, 0, 0);
  const today = new Date();
  today.setHours(14, 10, 0, 0);
  const yAt = yesterday.toISOString();
  const tAt = today.toISOString();
  const defaultQ = "What must a Letter of Indemnity say about the work location?";
  const reply = answerAsk(defaultQ, false, "T3 · F&B", []);
  const messages: Message[] = [
    { id: "dls-u-default", role: "user", text: defaultQ, at: yAt, userState: "default", demoLabel: "User · Default" },
    { id: "dls-a-default", role: "assistant", ...reply, at: yAt, demoLabel: "AI · Default" },
    { id: "dls-u-hover", role: "user", text: "When are noisy works allowed?", at: tAt, userState: "hover", demoLabel: "User · Hover" },
    { id: "dls-u-error", role: "user", text: "Do hot works need a permit?", at: tAt, userState: "error", demoLabel: "User · Error" },
    {
      id: "dls-a-cut",
      role: "assistant",
      kind: "interrupted",
      text: "Noisy works are limited to the hours in the Renovation Requirements. Weekend",
      at: tAt,
      demoLabel: "AI · Interrupted",
    },
    {
      id: "dls-a-err",
      role: "assistant",
      kind: "reply-error",
      text: "Something went wrong. Check your connection and try again.",
      at: tAt,
      demoLabel: "AI · Error",
    },
    {
      id: "dls-a-clarify",
      role: "assistant",
      kind: "clarify",
      text: "A terminal and a tenancy type keep this answer on the right requirements.",
      clarify: clarifyStep(0),
      at: tAt,
      demoLabel: "AI · Clarification",
    },
    { id: "dls-a-load", role: "assistant", kind: "loading", text: "Dreams are taking shape", at: tAt, demoLabel: "AI · Loading · Composer generating" },
  ];
  const thread: Thread = {
    id: ASK_DLS_STATES_ID,
    title: "DLS message states",
    unitId: "all",
    mode: "unit",
    terminal: "all",
    zone: "all",
    tenancyType: "all",
    messages,
    updatedAt: tAt,
  };
  const keys = threadKeys(cut);
  const rest = loadThreads(keys.threads).filter((item) => item.id !== ASK_DLS_STATES_ID);
  localStorage.setItem(keys.threads, JSON.stringify([thread, ...rest]));
  localStorage.setItem(keys.list, "shown");
}

function seedOneQuestion(cut: AskCut, id: string, text: string) {
  const at = new Date().toISOString();
  const messages = monthsVisit(text, at, undefined, cut, id === "ask-conflict" || id === "ask-conflicts");
  const thread: Thread = {
    id,
    title: threadTitle(text),
    unitId: "all",
    mode: "unit",
    terminal: "all",
    zone: "all",
    tenancyType: "all",
    messages,
    updatedAt: messages[messages.length - 1].at ?? at,
  };
  const keys = threadKeys(cut);
  const key = keys.threads;
  const listKey = keys.list;
  const rest = loadThreads(key).filter((item) => item.id !== id);
  localStorage.setItem(key, JSON.stringify([thread, ...rest]));
  localStorage.setItem(listKey, "shown");
}

/** Clears saved chats so the page shows the first-visit empty state. */
export function resetAskLanding(cut: AskCut) {
  const keys = threadKeys(cut);
  if (cut !== "v44") {
    localStorage.removeItem(keys.threads);
    localStorage.removeItem(keys.list);
    localStorage.removeItem(keys.inspector);
    return;
  }
  localStorage.removeItem(V44_THREADS_KEY);
  localStorage.removeItem(V44_LIST_KEY);
  localStorage.removeItem(V44_INSPECTOR_KEY);
}

const EXAMPLES: { label: string; prompt: string; terminal?: string; tenancyType?: Unit["tenancyType"] }[] = [
  { label: "F&B permits at T3", prompt: "What are the key permit requirements for F&B tenants at T3?", terminal: "T3", tenancyType: "F&B" },
  { label: "Hoarding height", prompt: "What hoarding height should we use?" },
  { label: "Hot work permit", prompt: "We need to do some welding in our unit. Walk me through everything we have to do for the hot works, according to the Renovation Requirements." },
  { label: "Fire alarm isolation", prompt: "How do we get the fire alarm isolated and the sprinkler system drained for our renovation? Give me the whole process." },
];

export function examplesFor(unit?: Unit, scope?: { terminal?: string; tenancyType?: Unit["tenancyType"] }) {
  const terminal = unit?.terminal ?? scope?.terminal;
  const tenancyType = unit?.tenancyType ?? scope?.tenancyType;
  const rows = EXAMPLES.filter((example) => {
    if (example.terminal && terminal && example.terminal !== terminal) return false;
    if (example.tenancyType && tenancyType && example.tenancyType !== tenancyType) return false;
    return true;
  });
  if (tenancyType === "F&B" && terminal && terminal !== "T3") {
    rows.unshift({
      label: `F&B permits at ${terminal}`,
      prompt: `What are the key permit requirements for F&B tenants at ${terminal}?`,
    });
  }
  return rows;
}

type ReportedReply = Pick<AskReply, "text" | "kind" | "sources" | "contextLabel" | "contextTitle" | "blocks" | "layout">;

type Source = {
  id: string;
  name: string;
  version: string;
  page: string;
  clause: string;
  passage: string;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  links?: { label: string; href: string }[];
  sources?: Source[];
  kind?: "answer" | "cannot" | "conflict" | "offtopic" | "notfound" | "clarify" | "loading" | "interrupted" | "reply-error";
  at?: string;
  contextLabel?: string;
  contextTitle?: string;
  clarify?: AskClarify;
  layout?: AskLayout;
  blocks?: AskBlock[];
  followUps?: string[];
  conflicts?: { label: string; detail: string; sources: Source[] }[];
  topics?: string[];
  userState?: "default" | "hover" | "error" | "edit" | "hover-edited";
  editedLabel?: string;
  demoLabel?: string;
  feedback?: {
    vote?: "up" | "down";
    reason?: string;
    note?: string;
    up?: { reason?: string; note?: string };
    down?: { reason?: string; note?: string };
  };
  /** Officer flag on this reply. Sources name which citations were flagged. */
  flagged?: boolean;
  flaggedSources?: string[];
  /** Clarification picks, shown back as the user's own message. */
  choices?: { question: string; answer: string }[];
  /** Whole seconds the reply was prepared, kept when the wait passed 3 seconds. */
  thoughtSeconds?: number;
  /** Stages that actually ran. A short wait does not list all four. */
  thoughtSteps?: string[];
};

function UserMessageBubble({
  message,
  onRetry,
}: {
  message: Message;
  onRetry: () => void;
}) {
  const state = message.userState ?? "default";
  const pinned = state === "hover" || state === "hover-edited" || state === "error";
  const [hover, setHover] = useState(state === "hover" || state === "hover-edited");
  const showActions = state !== "error" && (pinned ? state === "hover" || state === "hover-edited" : hover);

  return (
    <div
      className="ml-auto flex w-full max-w-[85%] flex-col items-end gap-1"
      onMouseEnter={() => {
        if (!pinned) setHover(true);
      }}
      onMouseLeave={() => {
        if (!pinned) setHover(false);
      }}
      onClick={() => {
        if (!pinned) setHover(true);
      }}
    >
      {message.demoLabel ? (
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-grey-400">{message.demoLabel}</p>
      ) : null}
      <div className="flex min-w-0 flex-col gap-2 rounded-[var(--radius-md)] bg-purple-100 p-4">
        {message.choices?.length ? (
          <div className="flex flex-col gap-4">
            <p className="text-base leading-5 text-black">Here are my choices:</p>
            {message.choices.map((choice) => (
              <div key={choice.question}>
                <p className="text-base leading-5 text-black">Q: "{choice.question}"</p>
                <p className="text-base leading-5 text-black">A: {choice.answer === "Skip" ? "[ Skipped ]" : `"${choice.answer}"`}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-base leading-5 text-black">{message.text}</p>
        )}
        {messageTime(message.at) ? <p className="text-right text-xs leading-4 text-grey-500">{messageTime(message.at)}</p> : null}
      </div>
      {showActions ? (
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Copy"
            className="grid size-4 place-items-center text-grey-700"
            onClick={() => void navigator.clipboard.writeText(message.choices?.length ? formatChoices(message.choices) : message.text)}
          >
            <ActionButtonIcon src={actionCopyIcon} />
          </button>
        </div>
      ) : null}
      {state === "error" ? (
        <p className="flex items-center gap-1 text-sm leading-4 text-red-600">
          <ActionButtonIcon src={exclamationAlertIcon} className="shrink-0" />
          Error sending message. Try again
          <button type="button" aria-label="Retry" className="grid size-4 place-items-center text-red-600" onClick={onRetry}>
            <ActionButtonIcon src={actionRefreshIcon} />
          </button>
        </p>
      ) : null}
    </div>
  );
}

function formatChoices(choices: { question: string; answer: string }[]) {
  const pairs = choices.map((choice) => `Q: "${choice.question}"\nA: ${choice.answer === "Skip" ? "[ Skipped ]" : `"${choice.answer}"`}`);
  return `Here are my choices:\n\n${pairs.join("\n\n")}`;
}

function messageTime(iso?: string) {
  return iso ? new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : null;
}

function dayKey(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function dayLabel(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const start = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  const diff = Math.round((start(today) - start(date)) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return date.toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  });
}

type Thread = {
  id: string;
  title: string;
  unitId: string;
  messages: Message[];
  updatedAt: string;
  mode?: "unit" | "attributes";
  terminal?: string;
  zone?: string;
  tenancyType?: string;
  pinned?: boolean;
};

export type AskContext = {
  mode: "unit" | "attributes";
  unitId: string;
  terminal: string;
  zone: string;
  tenancyType: string;
};

export const OPEN_CONTEXT: AskContext = { mode: "unit", unitId: "all", terminal: "all", zone: "all", tenancyType: "all" };

function loadThreads(key: string): Thread[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Thread[]) : [];
  } catch {
    return [];
  }
}

function contextOf(thread: Thread | undefined, draft: AskContext): AskContext {
  if (!thread) return draft;
  return {
    mode: thread.mode ?? "unit",
    unitId: thread.unitId,
    terminal: thread.terminal ?? "all",
    zone: thread.zone ?? "all",
    tenancyType: thread.tenancyType ?? "all",
  };
}

function scopeParts(mode: Thread["mode"], terminal?: string, zone?: string, tenancyType?: string, unitId?: string) {
  if (mode === "attributes") {
    const parts = [terminal, zone, tenancyType].filter((part) => part && part !== "all");
    return parts.length ? parts.join(" · ") : "All scope";
  }
  const row = V41_OFFICER_UNITS.find((item) => item.id === unitId);
  return row ? row.unitNo : "All units";
}

function scopeLine(thread: Thread, ask: boolean) {
  return scopeParts(ask ? thread.mode : "unit", thread.terminal, thread.zone, thread.tenancyType, thread.unitId);
}

function threadTitle(query: string) {
  return query.length > 60 ? `${query.slice(0, 57).trimEnd()}…` : query;
}

function threadTime(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  return date.toDateString() === today.toDateString()
    ? date.toLocaleTimeString("en-SG", { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString("en-SG", { day: "numeric", month: "short" });
}

function drawerStamp(iso: string) {
  const date = new Date(iso);
  const day = date.toLocaleDateString("en-SG", { day: "numeric", month: "short" });
  const time = date.toLocaleTimeString("en-SG", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${day}, ${time}`;
}

/** Navigation Header chat row: “Thu, 1 Oct, 2:49PM”. */
function navStamp(iso: string) {
  const date = new Date(iso);
  const weekday = date.toLocaleDateString("en-GB", { weekday: "short" });
  const day = date.toLocaleDateString("en-GB", { day: "numeric" });
  const month = date.toLocaleDateString("en-GB", { month: "short" });
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s/g, "");
  return `${weekday}, ${day} ${month}, ${time}`;
}

const MORE_SKIP = new Set(["what", "which", "when", "where", "should", "could", "would", "about", "with", "from", "this", "that", "your", "our", "have", "has", "does", "use", "used", "using"]);

function otherMatches(query: string, citedIds: Set<string>) {
  const words = query.toLowerCase().split(/[^a-z0-9&]+/).filter((word) => word.length > 3 && !MORE_SKIP.has(word));
  if (words.length === 0) return [];
  return DOCUMENTS.filter((doc) => {
    if (citedIds.has(doc.id)) return false;
    const hay = `${doc.name} ${doc.changelog}`.toLowerCase();
    return words.some((word) => hay.split(/[^a-z0-9&]+/).includes(word));
  });
}

function searchLibrary(query: string, unit?: Unit, scope?: { terminal?: string; zone?: string; tenancyType?: string }) {
  const words = query.toLowerCase().split(/[^a-z0-9&]+/).filter((word) => word.length > 2);
  if (words.length === 0) return [];
  return DOCUMENTS.map((doc) => {
    const hay = `${doc.name} ${doc.type} ${doc.changelog} ${doc.owner}`.toLowerCase();
    const matched = words.filter((word) => hay.includes(word)).length;
    const terminal = unit?.terminal ?? scope?.terminal;
    const zone = unit?.zone ?? scope?.zone;
    const tenancyType = unit?.tenancyType ?? scope?.tenancyType;
    const scoped = terminal || zone || tenancyType
      ? (!terminal || doc.terminal.some((item) => item === terminal)) && (!zone || doc.zone.some((item) => item === zone)) && (!tenancyType || doc.tenancyType.some((item) => item === tenancyType))
      : false;
    const scopeBonus = scoped ? 0.15 : 0;
    const score = matched === 0 ? 0 : Math.min(0.99, matched / words.length + scopeBonus);
    return { doc, score };
  })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

const OFFTOPIC_TEXT = "I can help with permits, renovation requirements and your tenancy documents. Try one below, or ask about your unit.";
const NOTFOUND_TEXT = "We couldn’t find this in the Document Library. Your Project Officer can take it from here — include your unit number and we’ll look into it.";
const NOTFOUND_OFFICER_TEXT = "We couldn’t find this in the Document Library. Check search shows what came back. If something’s missing or out of date, a quick update there helps the next reply.";
const NOTFOUND_OFFICER_V45_TEXT = "We couldn’t find this in the Document Library. If something’s missing or out of date, a quick update there helps the next reply.";

function replyText(message: Message, isOfficer: boolean, v45 = false) {
  if (message.kind === "offtopic") return OFFTOPIC_TEXT;
  if (message.kind === "notfound") return isOfficer ? (v45 ? NOTFOUND_OFFICER_V45_TEXT : NOTFOUND_OFFICER_TEXT) : NOTFOUND_TEXT;
  return message.text;
}

type AnswerScope = { unitNo?: string; parts?: string[] };

function answerScope(context: AskContext): AnswerScope {
  const line = scopeParts(context.mode, context.terminal, context.zone, context.tenancyType, context.unitId);
  if (line === "All units" || line === "All scope") return {};
  return context.mode === "attributes" ? { parts: line.split(" · ") } : { unitNo: line };
}

function scopeLead(scope: AnswerScope, everywhere: string) {
  if (scope.unitNo) return `At unit ${scope.unitNo}, `;
  if (scope.parts?.length) return `For ${scope.parts.join(", ")} units, `;
  return everywhere;
}

function topicReply(query: string, scope: AnswerScope): Omit<Message, "id" | "role"> {
  const q = query.toLowerCase();
  const doc = (id: string) => DOCUMENTS.find((item) => item.id === id)!;
  const cite = (id: string, page: string, clause: string): Source => {
    const item = doc(id);
    return { id: item.id, name: item.name, version: item.version, page, clause, passage: item.changelog };
  };
  const answer = (text: string, sources: Source[]): Omit<Message, "id" | "role"> => ({
    kind: "answer",
    text,
    links: sources.map((source) => ({ label: source.name, href: `/documents/${source.id}` })),
    sources,
  });
  if (/lead time/.test(q)) {
    return answer(
      "Yes. The Hot Work permit lead time went up from 3 to 5 working days in version 4.1 of the Fire Safety Requirements.",
      [cite("doc-fire", "Hot work", "Clause 5.9")],
    );
  }
  if (/weld|hot work/.test(q)) {
    return answer(
      `${scopeLead(scope, "For any unit, ")}welding counts as hot work, so it needs a Hot Work permit on top of the Permit to Work. Apply at least 5 working days before the works; this lead time went up from 3 days. Hoarding and dust control during the works follow Section 3 of the Renovation Requirements.`,
      [cite("doc-fire", "Hot work", "Clause 5.9"), cite("doc-renovation", "Section 3", "Clause 3.2")],
    );
  }
  if (/fire alarm|sprinkler|isolat/.test(q)) {
    return answer(
      `${scopeLead(scope, "For any unit, ")}the fire alarm must be isolated before the sprinkler system is drained. Book both through the fire safety process, at least 5 working days ahead. After the works, the system is restored and tested before the unit is handed back.`,
      [cite("doc-fire", "Isolation", "Clause 6.2"), cite("doc-renovation", "Section 5", "Clause 5.4")],
    );
  }
  if (/f&b|food/.test(q)) {
    return answer(
      `${scopeLead(scope, "For F&B tenants, ")}renovation starts with a Permit to Work. The shopfront and kitchen layout must follow the Tenant Design Guidelines (F&B). Before opening, the tenant needs an SFA food shop licence.`,
      [cite("doc-renovation", "Section 2", "Clause 2.1"), cite("doc-design", "Section 4", "Clause 4.1"), cite("doc-sfa", "Licence", "Step 2")],
    );
  }
  return answer(
    `${scopeLead(scope, "For any renovation, ")}start with a Permit to Work. Hot work needs its own permit when there is welding, and the fire alarm is isolated before a sprinkler is drained. The lead time for that fire permit is in the fire safety requirements.`,
    [cite("doc-renovation", "Section 3", "Clause 3.2"), cite("doc-fire", "Hot work", "Clause 5.9")],
  );
}

function replyFor(query: string, scoped = false, scope?: AnswerScope): Omit<Message, "id" | "role"> {
  const q = query.toLowerCase();
  if (scoped && /weather|salary|payroll|lunch|joke|who won/.test(q)) {
    return { kind: "offtopic", text: OFFTOPIC_TEXT };
  }
  if (scoped && /\bpark|signage|loading bay|operating hours|storage room/.test(q)) {
    return { kind: "notfound", text: NOTFOUND_TEXT };
  }
  if (/weather|salary|payroll|lunch|joke|who won/.test(q)) {
    return {
      kind: "cannot",
      text: "I can’t answer this from the Document Library.",
    };
  }
  if (/hoarding height|disagree|which document|conflict/.test(q)) {
    const renovation = DOCUMENTS.find((doc) => doc.id === "doc-renovation")!;
    const hoarding = DOCUMENTS.find((doc) => doc.id === "doc-hoarding")!;
    return {
      kind: "conflict",
      text: "These documents disagree, so this answer does not pick a winner. An officer needs to correct the source document.",
      sources: [
        { id: renovation.id, name: renovation.name, version: renovation.version, page: "Section 3", clause: "Clause 3.2", passage: renovation.changelog },
        { id: hoarding.id, name: hoarding.name, version: hoarding.version, page: "Hoarding height", clause: "Height note", passage: hoarding.changelog },
      ],
    };
  }
  if (scope) return topicReply(query, scope);
  const renovation = DOCUMENTS.find((doc) => doc.id === "doc-renovation")!;
  const fire = DOCUMENTS.find((doc) => doc.id === "doc-fire")!;
  return {
    kind: "answer",
    text: "For renovation at this unit, start with a Permit to Work. Hot work needs its own permit when there is welding, and the fire alarm is isolated before a sprinkler is drained. The lead time for that fire permit is in the fire safety requirements.",
    links: [
      { label: renovation.name, href: `/documents/${renovation.id}` },
      { label: fire.name, href: `/documents/${fire.id}` },
    ],
    sources: [
      { id: renovation.id, name: renovation.name, version: renovation.version, page: "Section 3", clause: "Clause 3.2", passage: renovation.changelog },
      { id: fire.id, name: fire.name, version: fire.version, page: "Hot work", clause: "Clause 5.9", passage: fire.changelog },
    ],
  };
}

/** Older replies saved “For T4, Retail only.” Show the same guiding line. */
function scopeCopy(title?: string, label?: string) {
  const saved = label?.match(/^For (.+) only\.$/);
  if (saved && !title) {
    return `This answer is for ${saved[1]}. If your unit is different, tell me and I’ll adjust it.`;
  }
  if (title && label) return `${title.replace(/\.$/, "")}. ${label}`;
  return label || title || "";
}

export function ChatV42Page() {
  const { role } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const askV47 = isV47Path(location.pathname);
  const askV49 = isV49Path(location.pathname);
  const askV55 = isV55Path(location.pathname);
  const askV54 = isV54Path(location.pathname);
  const askV53 = isV53Path(location.pathname);
  const askV52 = isV52Path(location.pathname);
  const askV50 = usesV50Cut(location.pathname);
  /** Navigation Header sidebar. v48, v49, and v50. v47 keeps the TeMPo wordmark list. */
  const navRail = isV48Path(location.pathname) || askV49 || askV50;
  /** v47 chat behaviour, also on v48, v49, and v50. v46 keeps the earlier wait and the Submit on clarification. */
  const askLatest = askV47 || isV48Path(location.pathname) || askV49 || askV50;
  const askNext = isV46Path(location.pathname) || askV47 || isV48Path(location.pathname) || askV49 || askV50;
  const ask = isV43Path(location.pathname) || isV44Path(location.pathname) || isV45Path(location.pathname) || askNext;
  const drawer = isV44Path(location.pathname) || isV45Path(location.pathname) || askNext;
  const pageHeader = isV45Path(location.pathname) || isV46Path(location.pathname);
  const chat45 = drawer;
  const listStorageKey = askV55 ? V55_LIST_KEY : askV54 ? V54_LIST_KEY : askV53 ? V53_LIST_KEY : askV52 ? V52_LIST_KEY : askV50 ? V50_LIST_KEY : askV49 || isV48Path(location.pathname) ? V48_LIST_KEY : isV47Path(location.pathname) ? V47_LIST_KEY : isV46Path(location.pathname) ? V46_LIST_KEY : isV45Path(location.pathname) ? V45_LIST_KEY : drawer ? V44_LIST_KEY : V43_LIST_KEY;
  const inspectorStorageKey = askV55 ? V55_INSPECTOR_KEY : askV54 ? V54_INSPECTOR_KEY : askV53 ? V53_INSPECTOR_KEY : askV52 ? V52_INSPECTOR_KEY : askV50 ? V50_INSPECTOR_KEY : askV49 || isV48Path(location.pathname) ? V48_INSPECTOR_KEY : isV47Path(location.pathname) ? V47_INSPECTOR_KEY : isV46Path(location.pathname) ? V46_INSPECTOR_KEY : isV45Path(location.pathname) ? V45_INSPECTOR_KEY : drawer ? V44_INSPECTOR_KEY : V43_INSPECTOR_KEY;
  const [inspectorHidden, setInspectorHidden] = useState(() => ask && localStorage.getItem(inspectorStorageKey) === "hidden");
  const isOfficer = role === "officer";
  const showInspector = isOfficer && !inspectorHidden;
  const [citedSources, setCitedSources] = useState<Source[] | null>(null);
  const [sourcePane, setSourcePane] = useState<"sources" | "accuracy">("sources");
  const sourcesOpen = Boolean((pageHeader || askNext) && citedSources);
  const [listHidden, setListHidden] = useState(() => ask && localStorage.getItem(listStorageKey) === "hidden");
  const railOutside = chat45 && listHidden;
  const inspectorColumn = showInspector && !pageHeader && !askNext;
  const rightRailOutside = chat45 && isOfficer && !inspectorColumn && !sourcesOpen && !askNext;
  const v45Tracks = navRail
    ? listHidden
      ? "desktop:grid-cols-[56px_minmax(0,1fr)]"
      : "desktop:grid-cols-[267px_minmax(0,1fr)]"
    : railOutside
    ? rightRailOutside
      ? "desktop:grid-cols-[56px_repeat(12,minmax(0,1fr))_56px]"
      : "desktop:grid-cols-[56px_repeat(12,minmax(0,1fr))]"
    : rightRailOutside
      ? "desktop:grid-cols-[repeat(12,minmax(0,1fr))_56px]"
      : "desktop:grid-cols-12";
  const v45PaneSpan = navRail
    ? "desktop:col-span-1"
    : railOutside
    ? rightRailOutside ? "desktop:col-span-13" : "desktop:col-span-12"
    : rightRailOutside ? "desktop:col-span-11" : "desktop:col-span-10";
  const v45ChatSpan = navRail
    ? "desktop:col-span-1"
    : inspectorColumn || sourcesOpen
    ? listHidden ? "desktop:col-span-8" : "desktop:col-span-6"
    : listHidden ? "desktop:col-span-12" : "desktop:col-span-10";
  function toggleList(hidden: boolean) {
    setListHidden(hidden);
    localStorage.setItem(listStorageKey, hidden ? "hidden" : "shown");
  }
  function toggleInspector(hidden: boolean) {
    setInspectorHidden(hidden);
    localStorage.setItem(inspectorStorageKey, hidden ? "hidden" : "shown");
  }
  function openPreview(id: string, source?: Source) {
    setPreviewDocId(id.split("#")[0]);
    setPreviewCitation(source ? { page: source.page, clause: source.clause, passage: source.passage } : null);
  }
  function showSources(sources: Source[] | null) {
    setSourcePane("sources");
    setCitedSources(sources);
  }
  function openAccuracy(pane: "sources" | "accuracy" = "accuracy") {
    const latest = [...messages].reverse().find((message) => message.sources && message.sources.length > 0);
    setSourcePane(pane);
    setCitedSources(latest?.sources ?? []);
  }
  function checkSearch(question: string, sources?: Source[]) {
    const query = question.trim();
    setSearchQuery(query);
    setCited({ query, ids: sources?.map((source) => source.id) ?? [], sources: sources ?? [] });
    if (window.matchMedia("(min-width: 1280px)").matches) {
      toggleInspector(false);
      setMobileSearchOpen(false);
    } else {
      setMobileSearchOpen(true);
    }
  }
  const storeKey = askV55 ? V55_THREADS_KEY : askV54 ? V54_THREADS_KEY : askV53 ? V53_THREADS_KEY : askV52 ? V52_THREADS_KEY : askV50 ? V50_THREADS_KEY : askV49 || isV48Path(location.pathname) ? V48_THREADS_KEY : isV47Path(location.pathname) ? V47_THREADS_KEY : isV46Path(location.pathname) ? V46_THREADS_KEY : isV45Path(location.pathname) ? V45_THREADS_KEY : drawer ? V44_THREADS_KEY : ask ? V43_THREADS_KEY : V42_THREADS_KEY;
  const [threads, setThreads] = useState<Thread[]>(() => loadThreads(storeKey));
  const [activeId, setActiveId] = useState<string | null>(null);
  const seed = location.state as { question?: string; context?: AskContext; focus?: boolean } | null;
  const [focusComposer] = useState(() => Boolean(pageHeader && seed?.focus));
  const [draftContext, setDraftContext] = useState<AskContext>(seed?.context ?? OPEN_CONTEXT);
  const [showList, setShowList] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [previewCitation, setPreviewCitation] = useState<{ page: string; clause: string; passage: string } | null>(null);
  const [cited, setCited] = useState<{ query: string; ids: string[]; sources: Source[] } | null>(null);
  const [draft, setDraft] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [thinking, setThinking] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [freshUserId, setFreshUserId] = useState<string | null>(null);
  const thinkingTimer = useRef<number | null>(null);
  const thinkingStarted = useRef(0);
  const clarifyPicks = useRef(new Map<string, string[]>());
  const clarifySent = useRef(new Set<string>());
  const liveReply = useRef<{ threadId: string; answerId: string; plain: string; inserted: boolean } | null>(null);
  const shownReply = useRef("");
  const [renaming, setRenaming] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const renameCancel = useRef(false);
  const busy = thinking || streamingId !== null;
  const active = threads.find((thread) => thread.id === activeId);
  const messages = active?.messages ?? [];
  const generating = Boolean(askNext && (thinking || streamingId || messages.some((message) => message.kind === "loading")));
  const replySources = askNext
    ? [...messages].reverse().find((message) => message.role === "assistant" && message.kind !== "clarify")?.sources ?? []
    : [];
  const moreDocs = pageHeader && isOfficer && citedSources && !askNext
    ? otherMatches(
        (() => {
          const index = messages.findIndex((message) => message.sources === citedSources);
          return index > 0 && messages[index - 1]?.role === "user" ? messages[index - 1].text : "";
        })(),
        new Set(citedSources.map((source) => source.id)),
      )
    : [];
  const centeredEmpty = chat45 && messages.length === 0 && !thinking;
  const context = contextOf(active, draftContext);
  const unitId = context.unitId;
  const [hits, setHits] = useState<{ doc: DocItem; score: number }[]>([]);
  const [searching, setSearching] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const pinMonthsTop = useRef(false);
  const attributes = ask && context.mode === "attributes";
  const unit = !attributes && unitId !== "all" ? V41_OFFICER_UNITS.find((item) => item.id === unitId) : undefined;
  const attributeScope = attributes
    ? {
        terminal: context.terminal === "all" ? undefined : context.terminal,
        zone: context.zone === "all" ? undefined : context.zone,
        tenancyType: context.tenancyType === "all" ? undefined : (context.tenancyType as Unit["tenancyType"]),
      }
    : undefined;
  const ready = askNext || attributes || unitId === "all" || Boolean(unit);
  const scopeChips = unit
    ? [unit.terminal, unit.zone, unit.tenancyType]
    : attributes
      ? [
          context.terminal === "all" ? "All Terminals" : context.terminal,
          context.zone === "all" ? "All Zones" : context.zone,
          context.tenancyType === "all" ? "All types" : context.tenancyType,
        ]
      : ["All Terminals", "All Zones"];
  const examples = askNext ? NEXT_PROMPTS : examplesFor(unit, attributeScope);
  const subtitle = pageHeader
    ? "Get answers on permits, renovation rules, and documents."
    : unit
    ? `Get answers on permits, renovation rules, and documents for ${v41UnitLabel(unit)}.`
    : attributes
      ? `Get answers on permits, renovation rules, and documents for ${scopeChips.join(", ")}.`
      : "Get answers on permits, renovation rules, and documents.";

  useEffect(() => {
    localStorage.setItem(storeKey, JSON.stringify(threads));
  }, [storeKey, threads]);

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    if (pinMonthsTop.current && activeId === ASK_MONTHS_ID) {
      node.scrollTop = 0;
      pinMonthsTop.current = false;
      return;
    }
    node.scrollTop = node.scrollHeight;
    const reply = askNext && !thinking && !streamingId ? node.querySelector<HTMLElement>("article:last-of-type") : null;
    if (reply && reply.offsetHeight > node.clientHeight * 0.7) {
      node.scrollTop += reply.getBoundingClientRect().top - node.getBoundingClientRect().top - 24;
    }
  }, [activeId, messages.length, thinking, askNext ? streamingId : null]);

  useEffect(() => () => {
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
  }, []);

  function setUnitId(value: string) {
    writeContext({ ...context, mode: "unit", unitId: value });
  }

  function writeContext(next: AskContext) {
    if (!active) {
      setDraftContext(next);
      return;
    }
    setThreads((current) =>
      current.map((thread) =>
        thread.id === active.id
          ? { ...thread, unitId: next.unitId, mode: next.mode, terminal: next.terminal, zone: next.zone, tenancyType: next.tenancyType }
          : thread,
      ),
    );
  }

  function lastQuestion(thread?: Thread) {
    return [...(thread?.messages ?? [])].reverse().find((message) => message.role === "user")?.text ?? "";
  }

  function openThread(id: string | null) {
    const next = threads.find((thread) => thread.id === id);
    setActiveId(next ? next.id : null);
    if (!next) setDraftContext(context);
    setSearchQuery(lastQuestion(next));
    setDraft("");
    setShowList(false);
    setCitedSources(null);
  }

  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  function deleteThread(id: string) {
    setThreads((current) => current.filter((thread) => thread.id !== id));
    if (id === activeId) {
      setActiveId(null);
      setSearchQuery("");
    }
  }

  function requestDelete(id: string) {
    if (!askNext) {
      deleteThread(id);
      return;
    }
    setPendingDelete(id);
  }

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setHits([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const timer = window.setTimeout(() => {
      setHits(searchLibrary(q, unit, attributeScope));
      setSearching(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchQuery, unit, attributeScope?.terminal, attributeScope?.zone, attributeScope?.tenancyType]);

  const [spokenContext, setSpokenContext] = useState("");

  function latestReply() {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const message = messages[index];
      if (message.role === "assistant" && message.kind !== "clarify") return message;
    }
    return undefined;
  }

  const [report, setReport] = useState<{ index: number; question: string; reply: ReportedReply; flagged: string[] } | null>(null);

  function openReport(index: number, flagged: string[] = []) {
    const message = messages[index];
    if (!message) return;
    const question = messages.slice(0, index).reverse().find((item) => item.role === "user")?.text ?? "";
    setReport({
      index,
      question,
      reply: {
        text: officerNote(message) ? `${visibleReply(message)}\n\nOfficer note: ${message.text}` : visibleReply(message),
        kind: message.kind === "conflict" || message.kind === "notfound" || message.kind === "offtopic" || message.kind === "cannot" ? message.kind : "answer",
        sources: message.sources,
        contextLabel: message.contextLabel,
        contextTitle: message.contextTitle,
        blocks: message.blocks,
        layout: message.layout,
      },
      flagged,
    });
  }

  function flagReply(index: number) {
    openReport(index);
  }

  function beginThinking() {
    thinkingStarted.current = Date.now();
    setThinking(true);
  }

  /** Latest chat keeps a "Thought for" line only once the wait has passed 3 seconds. */
  function waitedSeconds() {
    const seconds = Math.round((Date.now() - thinkingStarted.current) / 1000);
    return askLatest && seconds > 3 ? seconds : undefined;
  }

  /** v50: after 3 seconds, keep the clock and only the stages that ran. */
  function thoughtFields(): { thoughtSeconds?: number; thoughtSteps?: string[] } {
    const elapsed = Date.now() - thinkingStarted.current;
    if (askV50) {
      if (elapsed < 3000) return {};
      const count = Math.min(THINKING_STEPS.length, Math.floor(elapsed / 700) + 1);
      return {
        thoughtSeconds: Math.max(3, Math.round(elapsed / 1000)),
        thoughtSteps: THINKING_STEPS.slice(0, count),
      };
    }
    const thoughtSeconds = waitedSeconds();
    return thoughtSeconds ? { thoughtSeconds } : {};
  }

  function pushExchange(threadId: string, userMessage: Message, answer: Omit<Message, "id" | "role" | "at">) {
    const answerId = crypto.randomUUID();
    const finish = () => {
      const repliedAt = new Date().toISOString();
      const thought = thoughtFields();
      setThreads((current) =>
        current.map((thread) =>
          thread.id === threadId
            ? {
                ...thread,
                messages: [...thread.messages, { id: answerId, role: "assistant" as const, ...answer, ...thought, at: repliedAt }],
                updatedAt: repliedAt,
              }
            : thread,
        ),
      );
    };
    if (!drawer) {
      finish();
      return;
    }
    setFreshUserId(userMessage.id);
    beginThinking();
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
    thinkingTimer.current = window.setTimeout(() => {
      setStreamingId(answerId);
      finish();
      setThinking(false);
      thinkingTimer.current = null;
    }, askNext ? thinkingMs(answer) : 1400);
  }

  function clarifyAnswers(message: Message) {
    const steps = clarifySteps();
    const saved = clarifyPicks.current.get(message.id) ?? steps.map((_, index) => message.clarify?.answers?.[index] ?? "");
    return steps.map((_, index) => saved[index] ?? "");
  }

  /** Keep one answer on the card. The latest chat sends as soon as the last answer is in. */
  function stageClarify(message: Message, stepIndex: number, choice: string) {
    if (!active || !message.clarify || message.clarify.submitted || clarifySent.current.has(message.id)) return;
    const steps = clarifySteps();
    const answers = clarifyAnswers(message);
    answers[stepIndex] = choice;
    clarifyPicks.current.set(message.id, answers);
    const cursor = stepIndex < steps.length - 1 ? stepIndex + 1 : stepIndex;
    patchMessage(message.id, { clarify: { ...message.clarify, answers, cursor } });
  }

  function moveClarify(message: Message, cursor: number) {
    if (!message.clarify || message.clarify.submitted || clarifySent.current.has(message.id)) return;
    const answers = clarifyAnswers(message);
    clarifyPicks.current.set(message.id, answers);
    patchMessage(message.id, { clarify: { ...message.clarify, answers, cursor } });
  }

  /** Send every clarification answer in one pass. */
  function submitClarify(message: Message) {
    if (!active || !message.clarify || message.clarify.submitted || clarifySent.current.has(message.id)) return;
    const steps = clarifySteps();
    const answers = clarifyAnswers(message);
    if (answers.length < steps.length || answers.some((item) => !item)) return;
    clarifySent.current.add(message.id);
    clarifyPicks.current.set(message.id, answers);
    patchMessage(message.id, { clarify: { ...message.clarify, answers, submitted: true } });
    const skipped = answers.flatMap((item, index) => (item === "Skip" ? [steps[index].field] : []));
    const nextContext = [spokenContext, ...answers.filter((item) => item !== "Skip")].filter(Boolean).join(" · ");
    setSpokenContext(nextContext);
    const question = message.clarify.question ?? "";
    const follow = answerAsk(question, isOfficer, nextContext || undefined, skipped);
    const now = new Date().toISOString();
    const choices = askLatest
      ? steps.map((step, index) => ({ question: step.prompt, answer: answers[index] }))
      : undefined;
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      text: choices ? formatChoices(choices) : nextContext || "Skip",
      choices,
      at: now,
    };
    if (choices) {
      setThreads((current) =>
        current.map((thread) =>
          thread.id === active.id ? { ...thread, messages: [...thread.messages, userMessage], updatedAt: now } : thread,
        ),
      );
    }
    pushExchange(active.id, userMessage, follow);
  }

  function visibleReply(message: Message) {
    if (askNext && message.kind === "notfound") return NOT_FOUND_NEXT;
    if (askNext && message.kind === "conflict") {
      if (!isOfficer && message.topics?.length) return TOPICS_LEAD;
      return message.sources?.length ? ESCALATE_SOURCED : ESCALATE;
    }
    return replyText(message, isOfficer, pageHeader);
  }

  /** One source opens its preview. Several open the Sources panel with just those, or the first preview where there is no panel. */
  function citeFor(message: Message) {
    return (indices: number[]) => {
      const list = indices.flatMap((index) => (message.sources?.[index] ? [message.sources[index]] : []));
      if (list.length === 0) return null;
      return (
        <SourcePill
          sources={list}
          preview={askNext}
          flow1={askV50}
          onOpen={() => (list.length > 1 && (pageHeader || askNext) ? showSources(list) : openPreview(list[0].id, list[0]))}
          onOpenOne={(source) => openPreview(source.id, source)}
        />
      );
    };
  }

  /** What only an officer sees under a reply that tenants and contractors get as a contact line. */
  function officerNote(message: Message) {
    return askNext && isOfficer && (message.kind === "conflict" || message.kind === "notfound") ? message.text : null;
  }

  function send(text: string) {
    const query = text.trim();
    if (!query || !ready || busy) return;
    if (askNext && active) {
      const pending = [...active.messages].reverse().find((message) => message.role === "assistant");
      if (pending?.kind === "clarify" && pending.clarify && !pending.clarify.submitted) {
        const index = pending.clarify.cursor ?? clarifySteps().findIndex((_, step) => !pending.clarify?.answers?.[step]);
        if (index >= 0) stageClarify(pending, index, query);
        setDraft("");
        return;
      }
    }
    setSearchQuery(query);
    const unreachable = askNext && /couldn.?t reach|cannot reach|can.?t reach|library is down/i.test(query);
    const raw = unreachable
      ? { kind: "reply-error" as const, text: "Couldn't reach the Document Library." }
      : askNext
        ? answerAsk(query, isOfficer, spokenContext || undefined)
        : replyFor(query, chat45, pageHeader ? answerScope(context) : undefined);
    const answer = raw.kind === "clarify" && raw.clarify
      ? { ...raw, clarify: { ...raw.clarify, question: query } }
      : raw;
    const now = new Date().toISOString();
    const userMessage: Message = { id: crypto.randomUUID(), role: "user", text: query, at: now };
    const scope = ask ? { mode: context.mode, terminal: context.terminal, zone: context.zone, tenancyType: context.tenancyType } : {};
    const threadId = active?.id ?? crypto.randomUUID();
    if (active) {
      setThreads((current) => [
        { ...active, messages: [...active.messages, userMessage], updatedAt: now },
        ...current.filter((thread) => thread.id !== active.id),
      ]);
    } else {
      setThreads((current) => [
        {
          id: threadId,
          title: threadTitle(query),
          unitId,
          messages: [userMessage],
          updatedAt: now,
          ...scope,
        },
        ...current,
      ]);
      setActiveId(threadId);
    }
    setDraft("");
    const answerId = crypto.randomUUID();
    const finish = () => {
      const repliedAt = new Date().toISOString();
      const thought = thoughtFields();
      setThreads((current) =>
        current.map((thread) =>
          thread.id === threadId
            ? {
                ...thread,
                messages: [...thread.messages, { id: answerId, role: "assistant" as const, ...answer, ...thought, at: repliedAt }],
                updatedAt: repliedAt,
              }
            : thread,
        ),
      );
    };
    if (!drawer) {
      finish();
      return;
    }
    setFreshUserId(userMessage.id);
    beginThinking();
    shownReply.current = "";
    liveReply.current = askNext ? { threadId, answerId, plain: replyPlain(answer), inserted: false } : null;
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
    thinkingTimer.current = window.setTimeout(() => {
      const stream = answer.kind !== "reply-error";
      if (liveReply.current?.answerId === answerId) {
        if (stream) liveReply.current.inserted = true;
        else liveReply.current = null;
      }
      if (stream) setStreamingId(answerId);
      finish();
      setThinking(false);
      thinkingTimer.current = null;
    }, askNext ? thinkingMs(answer) : 1400);
  }

  function pinThread(id: string) {
    setThreads((current) => current.map((thread) => (thread.id === id ? { ...thread, pinned: !thread.pinned } : thread)));
  }

  function renameThread(id: string, title: string) {
    const next = title.trim();
    if (!next) return;
    setThreads((current) => current.map((thread) => (thread.id === id ? { ...thread, title: next } : thread)));
  }

  function stopGenerating() {
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
    thinkingTimer.current = null;
    const live = liveReply.current;
    setThinking(false);
    setStreamingId(null);
    if (!live) return;
    const words = live.plain.split(/\s+/).filter(Boolean);
    const revealed = shownReply.current.trim();
    const partial = (revealed || words.slice(0, 14).join(" ")).trim();
    const clipped = revealed && revealed.length >= live.plain.trim().length ? revealed : partial;
    const at = new Date().toISOString();
    setThreads((current) =>
      current.map((thread) => {
        if (thread.id !== live.threadId) return thread;
        if (live.inserted) {
          return {
            ...thread,
            updatedAt: at,
            messages: thread.messages.map((message) =>
              message.id === live.answerId ? { ...message, kind: "interrupted" as const, text: clipped, blocks: undefined } : message,
            ),
          };
        }
        return {
          ...thread,
          updatedAt: at,
          messages: [...thread.messages, { id: live.answerId, role: "assistant" as const, kind: "interrupted" as const, text: clipped, at }],
        };
      }),
    );
    liveReply.current = null;
    shownReply.current = "";
  }

  function retryAnswer(answerId: string) {
    if (!active || !ready || busy) return;
    const index = active.messages.findIndex((message) => message.id === answerId);
    const query = [...active.messages.slice(0, index)].reverse().find((message) => message.role === "user")?.text.trim();
    if (!query) return;
    const unreachable = askNext && /couldn.?t reach|cannot reach|can.?t reach|library is down/i.test(query);
    const raw = unreachable
      ? { kind: "reply-error" as const, text: "Couldn't reach the Document Library." }
      : askNext
        ? answerAsk(query, isOfficer, spokenContext || undefined)
        : replyFor(query, chat45, pageHeader ? answerScope(context) : undefined);
    const answer = raw.kind === "clarify" && raw.clarify
      ? { ...raw, clarify: { ...raw.clarify, question: query } }
      : raw;
    const threadId = active.id;
    setSearchQuery(query);
    const finish = () => {
      const repliedAt = new Date().toISOString();
      const thought = thoughtFields();
      setThreads((current) =>
        current.map((thread) =>
          thread.id === threadId
            ? {
                ...thread,
                updatedAt: repliedAt,
                messages: thread.messages.map((message) =>
                  message.id === answerId
                    ? { id: answerId, role: "assistant" as const, ...answer, ...thought, at: repliedAt }
                    : message,
                ),
              }
            : thread,
        ),
      );
    };
    if (!drawer) {
      finish();
      return;
    }
    setThreads((current) =>
      current.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              messages: thread.messages.map((message) =>
                message.id === answerId ? { id: answerId, role: "assistant" as const, kind: "loading" as const, text: "Dreams are taking shape" } : message,
              ),
            }
          : thread,
      ),
    );
    beginThinking();
    shownReply.current = "";
    liveReply.current = askNext ? { threadId, answerId, plain: replyPlain(answer), inserted: true } : null;
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
    thinkingTimer.current = window.setTimeout(() => {
      const stream = answer.kind !== "reply-error";
      if (liveReply.current?.answerId === answerId) {
        if (!stream) liveReply.current = null;
      }
      if (stream) setStreamingId(answerId);
      finish();
      setThinking(false);
      thinkingTimer.current = null;
    }, askNext ? thinkingMs(answer) : 1400);
  }

  function patchMessage(id: string, patch: Partial<Message>) {
    setThreads((current) =>
      current.map((thread) =>
        thread.id !== activeId
          ? thread
          : {
              ...thread,
              messages: thread.messages.map((message) => (message.id === id ? { ...message, ...patch } : message)),
              updatedAt: new Date().toISOString(),
            },
      ),
    );
  }

  const openId = (location.state as { open?: string } | null)?.open;
  const openPanel = (location.state as { panel?: "sources" } | null)?.panel;
  useEffect(() => {
    if (!openId) return;
    if (openId === ASK_MONTHS_ID) pinMonthsTop.current = true;
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
    setThinking(false);
    setStreamingId(null);
    const loaded = loadThreads(storeKey);
    setThreads(loaded);
    setActiveId(openId);
    setDraft(openId === ASK_DLS_STATES_ID ? "What must a Letter of Indemnity say about the work location?" : "");
    setListHidden(false);
    if (openPanel === "sources") {
      const thread = loaded.find((item) => item.id === openId);
      const answer = [...(thread?.messages ?? [])].reverse().find((message) => message.role === "assistant" && message.sources?.length);
      const question = thread?.messages.find((message) => message.role === "user")?.text ?? "";
      setCitedSources(answer?.sources ?? []);
      setSourcePane("sources");
      setSearchQuery(question);
      setCited(answer?.sources ? { query: question, ids: answer.sources.map((source) => source.id), sources: answer.sources } : null);
    } else {
      setCitedSources(null);
      setCited(null);
      setSearchQuery("");
    }
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [openId, openPanel, storeKey, location.pathname, location.search, navigate]);

  const landing = (location.state as { empty?: boolean } | null)?.empty;
  useEffect(() => {
    if (!landing) return;
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
    setThinking(false);
    setStreamingId(null);
    setThreads([]);
    setActiveId(null);
    setDraft("");
    setSearchQuery("");
    setCited(null);
    setListHidden(false);
    setInspectorHidden(false);
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [landing, location.pathname, location.search, navigate]);

  const seededQuestion = useRef(false);
  useEffect(() => {
    if (!ask || seededQuestion.current) return;
    const question = (location.state as { question?: string } | null)?.question?.trim();
    if (!question) return;
    seededQuestion.current = true;
    send(question);
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [ask, location.pathname, location.search, location.state, navigate]);

  return (
    <div className={cn("flex flex-col gap-5 py-6", drawer && "min-h-0 flex-1 gap-0 bg-grey-25 py-0")}>
      {drawer ? null : <header className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-3 desktop:flex-row desktop:items-start desktop:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="text-[28px] leading-9 font-bold text-black">{ask ? "Ask TeMPo AI" : "Chat"}</h1>
            <p className="text-sm leading-[18px] text-grey-500">{subtitle}</p>
          </div>
          {ask ? null : (
          <div className="flex w-full min-w-0 flex-col gap-2 desktop:w-[259px] desktop:shrink-0">
            <SearchSelect
              className="w-full"
              label="For"
              value={unitId}
              options={[
                { value: "all", label: "All units" },
                ...V41_OFFICER_UNITS.map((item) => ({
                  value: item.id,
                  label: v41UnitLabel(item),
                  keywords: `${item.terminal} ${item.zone} ${item.tenancyType} ${item.company}`,
                })),
              ]}
              onChange={setUnitId}
              matchTrigger
              searchLabel="Search units"
              placeholder="Tenant name or unit number"
              labelClassName="font-bold text-grey-500"
              triggerClassName="h-9 flex-1 text-sm leading-[18px]"
            />
            <div className="flex flex-wrap gap-1 desktop:justify-end">
              {scopeChips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex h-[22px] w-fit shrink-0 items-center rounded-[6px] border border-grey-300 px-2 text-[11px] leading-[14px] font-bold text-grey-700"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
          )}
        </div>
      </header>}

      {pageHeader ? (
        <header className="flex min-w-0 flex-col gap-1 border-b border-grey-100 px-4 pt-5 pb-6 tablet:px-8 tablet:pt-8">
          <h1 className="text-[28px] leading-9 font-bold text-black">Ask TeMPo AI</h1>
          <p className="text-sm leading-[18px] text-grey-500">{subtitle}</p>
        </header>
      ) : null}

      <div className={cn("grid items-stretch gap-5 xl:grid-cols-12", drawer && "min-h-0 flex-1")}>
        <section
          aria-label={ask ? "Ask TeMPo AI" : "AI Assistant"}
          className={cn(
            "flex flex-col overflow-hidden",
            drawer
              ? "min-h-0 flex-1 bg-white"
              : cn(
                  "rounded-[12px] border border-grey-100 shadow-[0_1px_2px_0_#1212120d]",
                  ask ? "h-[calc(100dvh-11.5rem)] min-h-0 bg-grey-25 desktop:h-auto desktop:min-h-[640px]" : "min-h-[640px] bg-white",
                ),
            showInspector && !ask ? "xl:col-span-7" : "xl:col-span-12",
          )}
        >
          <div
            className={cn(
              "relative flex min-h-0 flex-1",
              drawer && "desktop:grid",
              drawer && (chat45 ? v45Tracks : "desktop:grid-cols-12"),
            )}
          >
          <ChatList
            threads={threads}
            activeId={activeId}
            onOpen={openThread}
            onDelete={requestDelete}
            onPin={askNext ? pinThread : undefined}
            onRename={askNext ? renameThread : undefined}
            searchable={askNext}
            ask={ask}
            onHide={ask ? () => toggleList(true) : undefined}
            onDismiss={ask ? () => setShowList(false) : undefined}
            onShow={ask ? () => toggleList(false) : undefined}
            collapsed={ask && listHidden}
            onNew={ask ? () => { openThread(null); setShowList(false); } : undefined}
            page={ask && !drawer && showList}
            drawer={drawer}
            libraryToggle={chat45}
            dlsToggle={askNext}
            navHeader={navRail}
            menuTab={askV50}
            projectsHref={navRail && !askV50 ? cutWorksHref(location.pathname) : undefined}
            generatingId={generating && activeId ? activeId : null}
            className={cn(
              showList
                ? drawer
                  ? "fixed inset-y-0 left-0 z-50 flex w-[min(320px,86vw)] flex-col bg-white shadow-[0px_6px_20px_rgba(18,18,18,0.08)]"
                  : ask
                    ? "fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-4.5rem)] min-h-[50dvh] flex-col overflow-hidden rounded-t-[var(--radius-2xl)] bg-white shadow-[var(--shadow-light-bg)]"
                    : "fixed inset-x-0 top-14 bottom-0 z-50 flex flex-col bg-white"
                : "hidden",
              "desktop:static desktop:inset-auto desktop:z-auto desktop:flex desktop:h-auto desktop:max-h-none desktop:min-h-0 desktop:w-auto desktop:overflow-visible desktop:rounded-none desktop:shadow-none",
              chat45 ? "desktop:h-full desktop:border-y-0 desktop:border-r desktop:border-l-0 desktop:border-grey-200 desktop:bg-white" : "desktop:border-0 desktop:bg-grey-50",
              listHidden ? (drawer ? "desktop:col-span-1 desktop:w-full" : "desktop:w-20") : drawer ? navRail ? "desktop:col-span-1 desktop:w-[267px] desktop:max-w-[267px] desktop:min-w-[267px]" : "desktop:col-span-2 desktop:w-auto desktop:min-w-0" : "desktop:w-[232px]",
            )}
          />
          {ask && showList ? (
            <button
              type="button"
              aria-label="Close chats"
              tabIndex={-1}
              className="fixed inset-0 z-40 bg-[rgba(18,18,18,0.6)] backdrop-blur-[16px] desktop:hidden"
              onClick={() => setShowList(false)}
            />
          ) : null}
          <div className={cn(
            "flex min-h-0 min-w-0 flex-1 flex-col",
            drawer ? "desktop:grid" : "desktop:flex-row",
            drawer && navRail && sourcesOpen
              ? "desktop:grid-cols-[minmax(0,1fr)_380px] desktop:grid-rows-[minmax(0,1fr)]"
              : drawer && "desktop:grid-cols-subgrid",
            drawer && (chat45 ? v45PaneSpan : listHidden ? "desktop:col-span-11" : "desktop:col-span-10"),
          )}>
          <div className={cn(
            "flex min-h-0 min-w-0 flex-1 flex-col",
            drawer && (chat45 ? "desktop:bg-grey-25" : "desktop:bg-white"),
            chat45 && v45ChatSpan,
            drawer && !chat45 && showInspector && (listHidden ? "desktop:col-span-7" : "desktop:col-span-6"),
            drawer && !chat45 && !showInspector && isOfficer && (listHidden ? "desktop:col-span-10" : "desktop:col-span-9"),
            drawer && !chat45 && !showInspector && !isOfficer && (listHidden ? "desktop:col-span-11" : "desktop:col-span-10"),
          )}>
          <header className={cn("flex items-center gap-3 px-4 py-4", askV50 ? "desktop:px-6" : "desktop:px-5", !ask && "border-b border-grey-100", centeredEmpty && "desktop:hidden")}>
            {chat45 ? (
              askV50 ? (
                <IconSemiMonoButton
                  aria-label="Chats"
                  title="Chats"
                  aria-expanded={showList}
                  onClick={() => setShowList(true)}
                  className="size-6 desktop:hidden"
                >
                  <ActionButtonIcon src={sidebarToggleGlyph} className="size-5" />
                </IconSemiMonoButton>
              ) : (
              <IconFullRoundedButton
                aria-label="Chats"
                title="Chats"
                aria-expanded={showList}
                onClick={() => setShowList(true)}
                className="desktop:hidden"
              >
                <SidebarToggleIcon className="size-5" />
              </IconFullRoundedButton>
              )
            ) : null}
            <span className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-purple-50 text-purple-600", chat45 && !askV50 && "hidden desktop:grid", askV50 && "hidden", centeredEmpty && "desktop:hidden")}>
              <MessageChatIcon className={askNext ? "size-5" : "size-4"} />
            </span>
            <div className={cn("min-w-0 flex-1", centeredEmpty && "invisible")} aria-hidden={centeredEmpty || undefined}>
              {renaming && active ? (
                <span className="inline-grid max-w-full">
                  <span aria-hidden className="invisible col-start-1 row-start-1 h-7 border border-transparent px-2 text-base leading-5 font-bold whitespace-pre">{titleDraft || "Chat name"}</span>
                  <input
                    id="chat-rename"
                    aria-label="Chat name"
                    ref={(node) => {
                      if (node && document.activeElement !== node) {
                        node.focus();
                        node.select();
                      }
                    }}
                    value={titleDraft}
                    onChange={(event) => setTitleDraft(event.target.value)}
                    onBlur={() => {
                      if (renameCancel.current) {
                        renameCancel.current = false;
                        return;
                      }
                      renameThread(active.id, titleDraft);
                      setRenaming(false);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        renameThread(active.id, titleDraft);
                        setRenaming(false);
                      }
                      if (event.key === "Escape") {
                        renameCancel.current = true;
                        setRenaming(false);
                      }
                    }}
                    className="col-start-1 row-start-1 h-7 w-0 min-w-full rounded-[8px] border border-purple-600 bg-white px-2 text-base leading-5 font-bold text-black outline-none"
                  />
                </span>
              ) : (
                <h2 className="truncate text-base font-bold">{active?.title ?? (ask ? "New chat" : "AI Assistant")}</h2>
              )}
              <p className={cn("truncate text-xs text-grey-500", askV50 && "desktop:hidden")}>
                {ask
                  ? active
                    ? askNext
                      ? threadTime(active.updatedAt)
                      : `${scopeLine(active, true)} · ${threadTime(active.updatedAt)}`
                    : askNext
                      ? "Answers cite the document and clause."
                      : scopeParts(context.mode, context.terminal, context.zone, context.tenancyType, context.unitId)
                  : "Answers come from the Document Library."}
              </p>
            </div>
            {askNext && active ? (
              <div className="flex shrink-0 items-center gap-2">
              <IconSemiMonoButton aria-label="New chat" title="New chat" onClick={() => openThread(null)} className="size-6">
                <ActionButtonIcon src={file20Icon} className="size-5" />
              </IconSemiMonoButton>
              <RowMenu
                semiRounded
                className="size-6"
                iconSrc={moreVertical20Icon}
                iconClassName="size-5"
                label="Chat actions"
                items={[
                  { id: "pin", label: active.pinned ? "Unpin" : "Pin", onSelect: () => pinThread(active.id) },
                  {
                    id: "rename",
                    label: "Rename",
                    onSelect: () => {
                      setTitleDraft(active.title);
                      setRenaming(true);
                    },
                  },
                ]}
              />
              </div>
            ) : null}
            {chat45 && isOfficer && !askNext ? (
              <div className="flex shrink-0 items-center gap-1 desktop:hidden">
                <RowMenu
                  iconFullRounded
                  label="More chat actions"
                  items={[{ id: "search-accuracy", label: "Document Search Accuracy", onSelect: pageHeader ? () => openAccuracy() : () => setMobileSearchOpen(true) }]}
                />
              </div>
            ) : chat45 ? null : drawer ? (
              <div className="flex shrink-0 items-center gap-1 desktop:hidden">
                {isOfficer ? (
                  <button
                    type="button"
                    aria-label="Document Search Accuracy"
                    title="Document Search Accuracy"
                    aria-haspopup="dialog"
                    aria-expanded={mobileSearchOpen}
                    onClick={() => setMobileSearchOpen(true)}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-grey-900 hover:bg-grey-50"
                  >
                    <ActionButtonIcon src={fileSearchIcon} className="size-5" />
                  </button>
                ) : null}
                <button
                  type="button"
                  aria-label="Chats"
                  title="Chats"
                  aria-expanded={showList}
                  onClick={() => setShowList(true)}
                  className="grid size-9 shrink-0 place-items-center rounded-full text-grey-900 hover:bg-grey-50"
                >
                  <ActionButtonIcon src={sidebarToggleGlyph} className="size-5" />
                </button>
              </div>
            ) : ask ? (
              <div className="flex shrink-0 items-center gap-1 desktop:hidden">
                {isOfficer ? (
                  <button
                    type="button"
                    aria-label="Document Search Accuracy"
                    title="Document Search Accuracy"
                    aria-haspopup="dialog"
                    aria-expanded={mobileSearchOpen}
                    onClick={() => setMobileSearchOpen(true)}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-grey-900 hover:bg-grey-50"
                  >
                    <ActionButtonIcon src={fileSearchIcon} className="size-5" />
                  </button>
                ) : null}
                <button
                  type="button"
                  aria-label="Chat history"
                  title="Chat history"
                  aria-haspopup="dialog"
                  aria-expanded={showList}
                  onClick={() => setShowList(true)}
                  className="grid size-9 shrink-0 place-items-center rounded-full text-grey-900 hover:bg-grey-50"
                >
                  <ActionButtonIcon src={historyIcon} className="size-5" />
                </button>
                {active ? (
                  <button
                    type="button"
                    aria-label="New chat"
                    title="New chat"
                    onClick={() => openThread(null)}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-grey-900 hover:bg-grey-50"
                  >
                    <ActionButtonIcon src={plus16Icon} className="size-5" />
                  </button>
                ) : null}
              </div>
            ) : (
            <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="Chats"
              aria-expanded={showList}
              onClick={() => setShowList((open) => !open)}
              className="grid size-8 shrink-0 place-items-center rounded-[8px] border border-grey-200 bg-white text-grey-900 hover:bg-grey-50 desktop:hidden"
            >
              <ActionButtonIcon src={sidebarToggleGlyph} />
            </button>
            <button
              type="button"
              onClick={() => openThread(null)}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] border border-grey-200 px-3 text-sm font-bold text-grey-900 hover:bg-grey-50"
            >
              <ActionButtonIcon src={plus16Icon} />
              New chat
            </button>
            </div>
            )}
          </header>
          <div ref={scroller} className={cn("flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-6", askNext && "desktop:px-20 desktop:pt-4 desktop:pb-0", centeredEmpty && "hidden")}>
        {centeredEmpty ? null : messages.length === 0 && !thinking ? (
          <EmptySpot
            image={chatIllustration}
            title={ready ? "Ask about this tenancy" : "Choose a unit to start"}
            line={
              ready
                ? "Every answer cites the document, version, and clause it came from."
                : "Pick a unit in For, then ask your question."
            }
          />
        ) : (
          <>
          {messages.map((message, index) => {
            if (askNext && message.kind === "clarify" && (message.clarify?.index ?? 0) > 0) return null;
            const showDay = chat45 && Boolean(message.at) && dayKey(message.at) !== dayKey(messages[index - 1]?.at);
            const previous = messages[index - 1];
            const hideClarifyPick =
              askNext &&
              message.role === "user" &&
              previous?.kind === "clarify" &&
              Boolean(previous.clarify) &&
              (previous.clarify!.options.includes(message.text) || message.text === "Skip");
            const body = hideClarifyPick ? null : message.role === "user" ? (
              askNext ? (
                <div key={message.id} className={cn(message.id === freshUserId && "ask-enter")}>
                  <UserMessageBubble
                    message={message}
                    onRetry={() => {
                      if (message.userState === "error") patchMessage(message.id, { userState: "default" });
                      else if (message.choices) {
                        const asked = [...messages.slice(0, index)].reverse().find((earlier) => earlier.kind === "clarify");
                        send(asked?.clarify?.question || message.text);
                      } else send(message.text);
                    }}
                  />
                </div>
              ) : ask ? (
                <div key={message.id} className={cn("ml-auto flex max-w-[85%] flex-col gap-2 rounded-[var(--radius-md)] bg-purple-100 p-4", message.id === freshUserId && "ask-enter")}>
                  <p className="text-base leading-5 text-black">{message.text}</p>
                  {messageTime(message.at) ? (
                    <p className="text-right text-xs leading-4 text-grey-500">{messageTime(message.at)}</p>
                  ) : null}
                </div>
              ) : (
                <p key={message.id} className="ml-auto max-w-[85%] rounded-[12px] bg-purple-600 px-4 py-3 text-base leading-6 text-white">{message.text}</p>
              )
            ) : (
              <article
                key={message.id}
                className={cn(
                  "max-w-[92%]",
                  ask ? "flex flex-col gap-2" : "rounded-[12px] border border-grey-100 bg-white p-4",
                  message.id === streamingId && "ask-enter",
                )}
              >
                <div>
                {message.demoLabel ? (
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-grey-400">{message.demoLabel}</p>
                ) : null}
                {askLatest && message.thoughtSeconds ? <ThoughtSummary seconds={message.thoughtSeconds} steps={message.thoughtSteps} /> : null}
                {askNext && (message.contextTitle || message.contextLabel) ? (
                  <p className="mb-3 text-base leading-5 text-black">{scopeCopy(message.contextTitle, message.contextLabel)}</p>
                ) : null}
                {message.kind === "loading" ? (
                  askV50 && !message.demoLabel ? (
                    <div className="ask-enter-delayed" role="status" aria-live="polite">
                      <ThinkingNow paced />
                    </div>
                  ) : (
                  <div role="status" aria-live="polite">
                    <p className="ask-shimmer w-fit text-base leading-5">Dreams are taking shape</p>
                    <span className="mt-2 flex h-[43px] w-[137px] items-start justify-between" aria-hidden>
                      {Array.from({ length: 10 }, (_, drop) => (
                        <svg key={drop} viewBox="0 0 9.77 20.45" className="ask-rain-drop h-[20.45px] w-[9.77px] shrink-0" style={{ animationDelay: `${drop * 140 - 1400}ms` }}>
                          <path fill="#cbac7e" d={RAIN_DROP_PATH} />
                        </svg>
                      ))}
                    </span>
                  </div>
                  )
                ) : message.kind === "interrupted" ? (
                  askV50 ? (
                    <div className="flex w-full flex-col gap-2">
                      {message.text ? (
                        <p className="border-b border-error-600 pb-4 text-base leading-5 text-black">{message.text}</p>
                      ) : null}
                      <div className="flex w-full items-center justify-between gap-3">
                        <p className="flex min-w-0 items-center gap-1 text-xs leading-4 text-error-600">
                          <ActionButtonIcon src={exclamationAlertIcon} />
                          Response was cut off
                        </p>
                        <ActionButton
                          variant="secondaryMono"
                          size="sm"
                          className="h-7 shrink-0 rounded-[var(--radius-md)] px-3"
                          onClick={() => retryAnswer(message.id)}
                        >
                          Regenerate
                        </ActionButton>
                      </div>
                    </div>
                  ) : (
                  <div className="flex flex-col gap-3">
                    {message.text ? <p className="text-base leading-5 text-black">{message.text}</p> : null}
                    <Banner
                      tone="warning"
                      title="Response was cut off"
                      action={
                        <ActionButton
                          variant="tertiary"
                          size="sm"
                          onClick={() => retryAnswer(message.id)}
                        >
                          Try again
                        </ActionButton>
                      }
                    >
                      The reply stopped before it finished.
                    </Banner>
                  </div>
                  )
                ) : message.kind === "reply-error" ? (
                  <Banner
                    tone="warning"
                    action={
                      <ActionButton
                        variant="tertiary"
                        size="sm"
                        onClick={() => retryAnswer(message.id)}
                      >
                        Try again
                      </ActionButton>
                    }
                  >
                    {message.text}
                  </Banner>
                ) : (
                <p className={cn("text-base text-black", ask ? "leading-5" : "leading-6")}>
                  {message.id === streamingId ? (
                    <StreamText
                      text={spokenLead(stripCites(visibleReply(message)), message.blocks)}
                      onProgress={(value) => {
                        shownReply.current = value;
                      }}
                      onDone={() => {
                        if (liveReply.current?.answerId === message.id) liveReply.current = null;
                        setStreamingId(null);
                      }}
                    />
                  ) : askNext ? (
                    <Rich text={spokenLead(visibleReply(message), message.blocks, true)} cite={message.kind === "answer" ? citeFor(message) : undefined} />
                  ) : chat45 && message.sources?.length && !(askNext && message.kind === "conflict") ? (
                    <CitedText text={visibleReply(message)} sources={message.sources} onOpen={(source) => openPreview(source.id, source)} />
                  ) : (
                    visibleReply(message)
                  )}
                </p>
                )}
                {message.id === streamingId || message.kind === "loading" || message.kind === "interrupted" || message.kind === "reply-error" ? null : (
                <div className={cn(drawer && "ask-enter")}>
                {askNext && message.blocks?.length ? (
                  <ReplyBlocks blocks={message.blocks} cite={citeFor(message)} className="mt-3" />
                ) : null}
                {message.kind === "offtopic" && !askV50 ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <p className="text-sm leading-5 text-grey-700">Try asking:</p>
                    <div className="flex flex-wrap gap-1">
                      {examples.slice(0, 3).map((example) => (
                        <button
                          key={example.label}
                          type="button"
                          onClick={() => setDraft(example.prompt)}
                          className={askNext ? SMALL_CHIP : "inline-flex h-[30px] items-center gap-0.5 rounded-full border border-grey-100 bg-white px-2.5 py-1.5 text-sm leading-[18px] font-bold text-grey-700 hover:border-purple-600 hover:bg-purple-100 hover:text-purple-700 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"}
                        >
                          <img src={sparkleIcon} alt="" className="size-4 shrink-0" />
                          {example.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
                {!askNext && message.contextLabel ? (
                  <p className="mt-3 text-sm leading-5 text-grey-700">{message.contextLabel}</p>
                ) : null}
                {askNext && isOfficer && (message.kind === "conflict" || message.kind === "notfound") && message.text ? (
                  <div className="mt-3 flex flex-col gap-3">
                    {message.conflicts?.length ? (
                      message.conflicts.map((group) => (
                        <div key={group.label} className="flex flex-col gap-1">
                          <p className="text-base leading-6 font-bold text-black">{group.label}</p>
                          <p className="text-base leading-6 text-black">{group.detail}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-base leading-6 text-black">{message.text}</p>
                    )}
                  </div>
                ) : null}
                {askNext && !isOfficer && message.kind === "conflict" && message.topics?.length ? (
                  <div className="mt-3 flex flex-col gap-3">
                    <ListBlock items={message.topics} />
                    <p className="text-base leading-6 text-black">{TOPICS_NEXT}</p>
                  </div>
                ) : null}
                {message.kind === "clarify" && message.clarify ? (
                  <ClarificationCard
                    clarify={message.clarify}
                    settled={Boolean(message.clarify.submitted) || messages.slice(index + 1).some((later) => later.role === "assistant" && later.kind !== "clarify")}
                    hideSettled={askLatest}
                    autoSend={askLatest}
                    library={askV50}
                    onStage={(stepIndex, choice) => stageClarify(message, stepIndex, choice)}
                    onMove={(cursor) => moveClarify(message, cursor)}
                    onSubmit={() => submitClarify(message)}
                  />
                ) : null}
                {message.kind === "notfound" && !isOfficer && !askNext ? (
                  <ProjectOfficerCard />
                ) : null}
                {message.kind === "cannot" ? (
                  <p className="mt-3 text-sm leading-5 text-grey-700">
                    Escalate to {ESCALATION.name},{" "}
                    <a className="font-bold text-purple-600" href={`mailto:${ESCALATION.email}`}>{ESCALATION.email}</a>
                  </p>
                ) : null}
                {message.links && message.links.length > 0 && !chat45 ? (
                  <ul className="mt-3 flex flex-col gap-1">
                    {message.links.map((link) => (
                      <li key={link.href}>
                        <Link to={link.href} className="text-sm font-bold text-purple-600">{link.label}</Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {(pageHeader || askNext) && message.sources && message.sources.length > 0 ? (
                  <div className="mt-3">
                    <SourcesButton
                      sources={message.sources}
                      open={citedSources === message.sources}
                      onOpen={() => showSources(message.sources ?? null)}
                      chip={askNext}
                    />
                  </div>
                ) : chat45 && message.layout === "combined" ? null : chat45 && message.sources && message.sources.length > 0 && !(askNext && message.kind === "conflict") ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2" role="list" aria-label="Sources">
                    {message.sources.map((source, index) => (
                      <FilterChip
                        key={source.id}
                        role="listitem"
                        title={`${source.name} · ${source.version} · ${source.page} · ${source.clause}`}
                        onClick={() => openPreview(source.id, source)}
                        className="max-w-full gap-1.5 pl-1.5"
                      >
                        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-purple-100 text-[11px] leading-none font-bold text-purple-700">
                          {index + 1}
                        </span>
                        <span className="min-w-0 truncate">{source.name}</span>
                        <span className="shrink-0 text-grey-500">· {shortClause(source.clause)}</span>
                      </FilterChip>
                    ))}
                  </div>
                ) : message.sources && message.sources.length > 0 && !(askNext && message.kind === "conflict") ? (
                  <div className="mt-4 flex flex-col gap-2">
                    <p className="text-sm font-bold">{chat45 ? "Sources" : "Searched documents"}</p>
                    {message.sources.map((source) => (
                      <div key={source.id} className="rounded-[8px] border border-grey-100 p-3">
                        {chat45 ? (
                          <button
                            type="button"
                            onClick={() => openPreview(source.id, source)}
                            className="text-left text-sm font-bold text-purple-600 hover:underline"
                          >
                            {source.name}
                          </button>
                        ) : (
                          <p className="text-sm font-bold">{source.name}</p>
                        )}
                        <p className="text-xs text-grey-500">{source.version} · {source.page} · {source.clause}</p>
                        <p className="mt-2 border-l-2 border-purple-300 pl-2 text-sm text-grey-700">{source.passage}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
                </div>
                )}
                </div>
                {ask && message.id !== streamingId && message.kind !== "loading" && message.kind !== "interrupted" && message.kind !== "reply-error" ? (
                  <div className={cn(drawer && "ask-enter-delayed")}>
                  <AnswerActions
                    text={
                      message.kind === "notfound" && !isOfficer && !askNext
                        ? `${replyText(message, isOfficer, pageHeader)}\n\n${PROJECT_OFFICER.name}\n${PROJECT_OFFICER.role}\n${PROJECT_OFFICER.email}`
                        : askNext && !isOfficer && message.topics?.length
                          ? [TOPICS_LEAD, ...message.topics.map((topic) => `- ${topic}`), TOPICS_NEXT].join("\n")
                          : askNext && message.blocks?.length
                          ? replyPlain(message)
                          : replyText(message, isOfficer, pageHeader)
                    }
                    time={messageTime(message.at)}
                    feedback={message.feedback}
                    independent={askV50}
                    onFeedback={askNext && message.kind !== "clarify" ? (feedback) => patchMessage(message.id, { feedback }) : undefined}
                    onReport={(askNext || isV44Path(location.pathname)) && isOfficer && message.kind !== "clarify" ? () => flagReply(index) : undefined}
                    flagged={message.flagged}
                    onRetry={askNext ? () => retryAnswer(message.id) : undefined}
                    checkSearch={
                      chat45 && !pageHeader && !askNext && isOfficer && message.kind !== "offtopic" && messages[index - 1]?.role === "user"
                        ? {
                            onOpen: () => checkSearch(messages[index - 1].text, message.sources),
                          }
                        : undefined
                    }
                  />
                  </div>
                ) : null}
                {askNext && !askV50 && message.id !== streamingId && index === messages.length - 1 && message.followUps?.length ? (
                  <FollowUps asks={message.followUps} disabled={busy} onAsk={askV50 ? (ask) => setDraft(ask) : send} />
                ) : null}
              </article>
            );
            return (
              <Fragment key={message.id}>
                {showDay && message.at ? (
                  <p className="flex items-center gap-3 py-1 text-xs leading-4 font-bold text-grey-500">
                    <span className="h-px flex-1 bg-grey-100" aria-hidden />
                    <time dateTime={message.at}>{dayLabel(message.at)}</time>
                    <span className="h-px flex-1 bg-grey-100" aria-hidden />
                  </p>
                ) : null}
                {body}
              </Fragment>
            );
          })}
          {drawer && thinking && !messages.some((item) => item.kind === "loading") ? (
            <div className="ask-enter-delayed flex flex-col gap-2" role="status" aria-live="polite">
              {askNext ? (
                askLatest ? <ThinkingNow paced={askV50} /> : <ExtendedThinking />
              ) : (
              <>
              <p className="ask-shimmer w-fit text-base leading-5">Dreams are taking shape</p>
              {!pageHeader ? (
                <ThinkingButterfly />
              ) : (
              <span className="flex h-[43px] w-[137px] items-start justify-between" aria-hidden>
                {Array.from({ length: 10 }, (_, index) => (
                  <svg
                    key={index}
                    viewBox="0 0 9.77 20.45"
                    className="ask-rain-drop h-[20.45px] w-[9.77px] shrink-0"
                    style={{ animationDelay: `${index * 140 - 1400}ms` }}
                  >
                    <path fill="#cbac7e" d={RAIN_DROP_PATH} />
                  </svg>
                ))}
              </span>
              )}
              </>
              )}
            </div>
          ) : null}
          </>
        )}
      </div>

          <form
            className={cn(
              "px-5 pt-2 pb-4",
              askNext && "pt-8 desktop:px-20",
              centeredEmpty && "mx-auto flex w-full max-w-[975px] flex-1 flex-col justify-center overflow-y-auto py-8",
            )}
            onSubmit={(event) => {
              event.preventDefault();
              send(draft);
            }}
          >
            {centeredEmpty ? (
              <div className="mb-10 flex flex-col items-center gap-6">
                <EmptySpot
                  compact
                  image={chatIllustration}
                  title={ready ? "Ask about this tenancy" : "Choose a unit to start"}
                  line={
                    ready
                      ? "Every answer cites the document, version, and clause it came from."
                      : "Pick a unit in For, then ask your question."
                  }
                />
                {askV50 ? null : (
                <div className={cn("flex flex-wrap justify-center", askNext ? "gap-4" : "gap-2")}>
                  {examples.map((example) => (
                    <button
                      key={example.label}
                      type="button"
                      onClick={() => setDraft(example.prompt)}
                      className={askNext ? PROMPT_CHIP : "inline-flex h-[30px] items-center gap-0.5 rounded-full border border-grey-100 bg-white px-2.5 py-1.5 text-sm leading-[18px] font-bold text-grey-700 hover:border-purple-600 hover:bg-purple-100 hover:text-purple-700 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"}
                    >
                      <img src={sparkleIcon} alt="" className="size-4 shrink-0" />
                      {askNext ? example.prompt : example.label}
                    </button>
                  ))}
                </div>
                )}
              </div>
            ) : ask && messages.length === 0 ? (
              <div className="mb-8 flex flex-wrap justify-center gap-4">
                {examples.map((example) => (
                  <button
                    key={example.label}
                    type="button"
                    onClick={() => setDraft(example.prompt)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-sm)] border border-grey-100 bg-white px-3 py-2 text-left text-sm leading-[18px] font-bold text-grey-700 hover:border-purple-600 hover:bg-purple-100 hover:text-purple-700 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
                  >
                    <img src={sparkleIcon} alt="" className="size-4 shrink-0" />
                    {example.label}
                  </button>
                ))}
              </div>
            ) : null}
            <div
              className={cn(
                "bg-white",
                ask
                  ? "rounded-[var(--radius-md)] border border-grey-100 p-6 shadow-[var(--shadow-light-bg)] focus-within:border-grey-200"
                  : "rounded-[16px] border border-grey-200 px-3 pt-3 pb-2 shadow-[0_1px_2px_0_#1212120d] focus-within:border-grey-300",
              )}
            >
              <div className={cn(ask && "flex items-start gap-2")}>
              {ask ? <img src={towerIcon} alt="" className="size-6 shrink-0 object-contain p-[1.5px]" /> : null}
              <textarea
                rows={draft ? 2 : 1}
                autoFocus={focusComposer}
                value={draft}
                disabled={!ready || generating}
                aria-label="Message"
                placeholder={ready ? "Ask about this tenancy" : "Choose a unit to start"}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    if (!generating) send(draft);
                  }
                }}
                className={cn(
                  "w-full resize-none bg-transparent text-base outline-none placeholder:text-grey-400 disabled:placeholder:text-grey-300",
                  ask ? "max-h-[300px] py-0.5 leading-5" : "leading-6",
                )}
              />
              </div>
              <div className={cn("flex items-end justify-end gap-3", ask ? "mt-6 desktop:mt-12" : "mt-2")}>
                {ask && !askNext ? <AskContextFields context={context} onChange={writeContext} fullOnPhone={pageHeader} /> : null}
                {generating ? (
                  askV50 ? (
                    <button
                      type="button"
                      aria-label="Stop generating"
                      onClick={stopGenerating}
                      className="ml-auto grid size-9 shrink-0 place-items-center rounded-[var(--radius-md)] bg-grey-100 text-grey-700"
                    >
                      <ActionButtonIcon src={stopActionIcon} className="size-4" />
                    </button>
                  ) : (
                  <button
                    type="button"
                    aria-label="Stop generating"
                    onClick={stopGenerating}
                    className={cn(
                      "ml-auto grid shrink-0 place-items-center bg-purple-600 text-white",
                      ask ? "size-9 rounded-[var(--radius-md)]" : "size-8 rounded-full",
                    )}
                  >
                    <ActionButtonIcon src={stopActionIcon} className="size-4" />
                  </button>
                  )
                ) : askV50 ? (
                  <IconSemiPrimaryButton
                    type="submit"
                    aria-label="Send"
                    disabled={!ready || busy || draft.trim().length === 0}
                  >
                    <ActionButtonIcon src={arrowTopIcon} />
                  </IconSemiPrimaryButton>
                ) : (
                <button
                  type="submit"
                  aria-label="Send"
                  disabled={!ready || busy || draft.trim().length === 0}
                  className={cn(
                    "ml-auto grid shrink-0 place-items-center bg-purple-600 text-white disabled:bg-grey-100 disabled:text-grey-400",
                    ask ? "size-9 rounded-[var(--radius-md)]" : "size-8 rounded-full",
                  )}
                >
                  <ActionButtonIcon src={arrowTopIcon} />
                </button>
                )}
              </div>
            </div>
            {!ask && messages.length === 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {examples.map((example) => (
                  <FilterChip key={example.label} onClick={() => setDraft(example.prompt)}>
                    {example.label}
                  </FilterChip>
                ))}
              </div>
            ) : null}
            <p className={cn("text-center text-xs leading-4 text-grey-500", ask ? "mt-2" : "mt-3")}>
              {askV50
                ? "Replies are generated by AI and can be wrong. Check critical and time-sensitive details. Do not share personal details in the chat."
                : "This is an AI-powered platform and can make mistakes. Please double-check responses."}
              {!askV50 && askNext ? " Replies are generated by AI." : null}
            </p>
          </form>
          </div>
          {sourcesOpen && citedSources ? (
            <>
              <button
                type="button"
                aria-label="Close sources"
                className="fixed inset-0 z-40 bg-[rgba(18,18,18,0.6)] backdrop-blur-[16px] desktop:hidden"
                onClick={() => showSources(null)}
              />
              <SourcesPanel
                sources={citedSources}
                onClose={() => showSources(null)}
                onOpen={openPreview}
                more={pageHeader && isOfficer ? moreDocs : undefined}
                pane={pageHeader && isOfficer && !askNext ? sourcePane : undefined}
                onPane={pageHeader && isOfficer && !askNext ? setSourcePane : undefined}
                search={(pageHeader || askNext) && isOfficer ? { query: searchQuery, hits, searching, hideScore: askNext, cited: replySources, onOpenDoc: (id) => openPreview(id, replySources.find((source) => source.id === id) ?? (cited?.query === searchQuery.trim() ? cited.sources.find((source) => source.id === id) : undefined)) } : undefined}
                sheet
                dlsClose={askV50}
              />
              <SourcesPanel
                sources={citedSources}
                onClose={() => {
                  showSources(null);
                  if (isOfficer) toggleInspector(true);
                }}
                onOpen={openPreview}
                more={pageHeader && isOfficer ? moreDocs : undefined}
                pane={pageHeader && isOfficer && !askNext ? sourcePane : undefined}
                onPane={pageHeader && isOfficer && !askNext ? setSourcePane : undefined}
                search={(pageHeader || askNext) && isOfficer ? { query: searchQuery, hits, searching, hideScore: askNext, cited: replySources, onOpenDoc: (id) => openPreview(id, replySources.find((source) => source.id === id) ?? (cited?.query === searchQuery.trim() ? cited.sources.find((source) => source.id === id) : undefined)) } : undefined}
                dlsClose={askV50}
                className={cn(
                  "desktop:m-0 desktop:h-full desktop:w-auto desktop:min-w-0 desktop:rounded-none desktop:border-y-0 desktop:border-r-0 desktop:border-l desktop:border-grey-100 desktop:bg-white desktop:shadow-none",
                  navRail ? "desktop:col-span-1" : "desktop:col-span-4",
                )}
              />
            </>
          ) : null}
          {ask && mobileSearchOpen ? (
            <button
              type="button"
              aria-label="Close Document Search Accuracy"
              className="fixed inset-0 z-40 bg-[rgba(18,18,18,0.6)] backdrop-blur-[16px] desktop:hidden"
              onClick={() => setMobileSearchOpen(false)}
            />
          ) : null}
          {ask && mobileSearchOpen ? (
            <SearchInspector
              query={searchQuery}
              hits={hits}
              searching={searching}
              onQuery={setSearchQuery}
              onAsk={() => send(searchQuery)}
              canAsk={ready}
              askAgent={!pageHeader}
              onHide={() => setMobileSearchOpen(false)}
              embedded
              sheet
              libraryToggle={chat45}
              citedIds={cited?.query === searchQuery.trim() ? cited.ids : undefined}
              onOpenDoc={chat45 ? (id) => openPreview(id, cited?.query === searchQuery.trim() ? cited.sources.find((source) => source.id === id) : undefined) : undefined}
              hideScore={askNext}
              cited={replySources}
            />
          ) : null}
          {ask && inspectorColumn && !sourcesOpen ? (
            <SearchInspector
              query={searchQuery}
              hits={hits}
              searching={searching}
              onQuery={setSearchQuery}
              onAsk={() => send(searchQuery)}
              canAsk={ready}
              askAgent={!pageHeader}
              onHide={() => toggleInspector(true)}
              embedded
              libraryToggle={chat45}
              citedIds={cited?.query === searchQuery.trim() ? cited.ids : undefined}
              onOpenDoc={chat45 ? (id) => openPreview(id, cited?.query === searchQuery.trim() ? cited.sources.find((source) => source.id === id) : undefined) : undefined}
              hideScore={askNext}
              cited={replySources}
              className={drawer ? "desktop:col-span-4 desktop:m-0 desktop:w-auto desktop:min-w-0 desktop:rounded-none desktop:border-y-0 desktop:border-r-0 desktop:border-l desktop:border-grey-100 desktop:bg-white desktop:shadow-none" : undefined}
            />
          ) : ask && isOfficer && !sourcesOpen && !askNext ? (
            <div className={cn("hidden w-16 shrink-0 flex-col items-center desktop:flex", drawer && "desktop:col-span-1 desktop:w-auto", pageHeader ? "desktop:bg-grey-50" : chat45 && "desktop:bg-grey-25")}>
              <div className={pageHeader ? "flex flex-col items-center gap-4 px-2 pt-5" : "flex h-[72px] items-center justify-center"}>
              {pageHeader ? (
                <button
                  type="button"
                  aria-label="Show sources"
                  title="Show sources"
                  onClick={() => openAccuracy("sources")}
                  className="grid size-10 place-items-center rounded-[8px] text-grey-500 hover:bg-grey-75"
                >
                  <SidebarToggleIcon flip className="size-5" />
                </button>
              ) : chat45 ? (
                <RowMenu
                  iconFullRounded
                  label="More chat actions"
                  items={[{ id: "search-accuracy", label: "Document Search Accuracy", onSelect: () => toggleInspector(false) }]}
                />
              ) : (
                <button
                  type="button"
                  aria-label="Show Document Search Accuracy"
                  onClick={() => toggleInspector(false)}
                  className="grid size-8 place-items-center rounded-[8px] border border-grey-200 bg-white text-grey-500 hover:bg-grey-50"
                >
                  <ActionButtonIcon src={sidebarToggleGlyph} className="-scale-x-100" />
                </button>
              )}
              </div>
            </div>
          ) : null}
          </div>
          </div>
        </section>
        {!ask && showInspector ? (
          <SearchInspector
            query={searchQuery}
            hits={hits}
            searching={searching}
            onQuery={setSearchQuery}
            onAsk={() => send(searchQuery)}
            canAsk={ready}
          />
        ) : null}
      </div>
      {chat45 ? <DocumentPreviewDrawer docId={previewDocId} citation={previewCitation} pdfOnly dlsClose={askV50} onClose={() => { setPreviewDocId(null); setPreviewCitation(null); }} /> : null}
      {report ? (
        <ReportDialog
          reply={report.reply}
          flagged={report.flagged}
          dls={isV48Path(location.pathname) || isV49Path(location.pathname) || askV50}
          inputs={askV50}
          onClose={() => setReport(null)}
          onSubmit={(filed) => {
            if (!active) return;
            setThreads((current) =>
              current.map((thread) =>
                thread.id === active.id
                  ? {
                      ...thread,
                      messages: thread.messages.map((message, index) =>
                        index === report.index ? { ...message, flagged: true, flaggedSources: filed.flagged } : message,
                      ),
                    }
                  : thread,
              ),
            );
          }}
        />
      ) : null}
      {pendingDelete ? (
        <TempoModal
          onClose={() => setPendingDelete(null)}
          closeLabel="Cancel delete"
          closeIcon={closeGlyph}
          titleId="delete-chat-title"
          title="Delete this chat?"
          subtitle={threads.find((thread) => thread.id === pendingDelete)?.title}
        >
          <ModalActions>
            <ActionButton variant="secondaryMono" className={MODAL_BUTTON} onClick={() => setPendingDelete(null)}>Cancel</ActionButton>
            <ActionButton
              className={MODAL_BUTTON}
              onClick={() => {
                deleteThread(pendingDelete);
                setPendingDelete(null);
              }}
            >
              Delete
            </ActionButton>
          </ModalActions>
        </TempoModal>
      ) : null}
    </div>
  );
}

export function AskContextFields({
  context,
  onChange,
  side = "top",
  fullOnPhone = false,
}: {
  context: AskContext;
  onChange: (next: AskContext) => void;
  side?: "top" | "bottom";
  fullOnPhone?: boolean;
}) {
  const choice = (mode: AskContext["mode"]) =>
    cn(
      "h-full rounded-[2px] px-2.5 text-sm leading-[18px]",
      context.mode === mode ? "bg-purple-100 font-bold text-purple-700" : "text-grey-700 hover:bg-grey-50",
    );
  const trigger = "h-9 text-sm leading-[18px]";
  const pick = (name: string, all: string, values: string[]) =>
    [{ value: "all", label: all, buttonLabel: name }, ...values.map((value) => ({ value, label: value }))];
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex h-9 shrink-0 items-center gap-0.5 rounded-[var(--radius-md)] border border-grey-200 p-0.5" role="group" aria-label="Scope by">
        <button type="button" className={choice("unit")} aria-pressed={context.mode === "unit"} onClick={() => onChange({ ...context, mode: "unit" })}>
          Unit
        </button>
        <button type="button" className={choice("attributes")} aria-pressed={context.mode === "attributes"} onClick={() => onChange({ ...context, mode: "attributes" })}>
          Attributes
        </button>
      </div>
      {context.mode === "unit" ? (
        <SearchSelect
          className="min-w-0"
          label="Unit"
          labelClassName="sr-only"
          triggerClassName={cn(trigger, "max-w-[220px]")}
          value={context.unitId}
          active={context.unitId !== "all"}
          options={[
            { value: "all", label: "All units" },
            ...V41_OFFICER_UNITS.map((item) => ({
              value: item.id,
              label: v41UnitLabel(item),
              keywords: `${item.terminal} ${item.zone} ${item.tenancyType} ${item.company}`,
            })),
          ]}
          onChange={(unitId) => onChange({ ...context, unitId })}
          side={side}
          fullOnPhone={fullOnPhone}
          searchLabel="Search LMS units"
          placeholder="Search LMS units"
        />
      ) : (
        <>
          <SearchSelect label="Terminal" labelClassName="sr-only" triggerClassName={trigger} side={side} matchTrigger value={context.terminal} active={context.terminal !== "all"} options={pick("Terminal", "All terminals", ["T1", "T2", "T3", "T4"])} onChange={(terminal) => onChange({ ...context, terminal })} />
          <SearchSelect label="Zone" labelClassName="sr-only" triggerClassName={trigger} side={side} matchTrigger value={context.zone} active={context.zone !== "all"} options={pick("Zone", "All zones", ["Airside", "Landside"])} onChange={(zone) => onChange({ ...context, zone })} />
          <SearchSelect label="Tenancy type" labelClassName="sr-only" triggerClassName={trigger} side={side} matchTrigger value={context.tenancyType} active={context.tenancyType !== "all"} options={pick("Type", "All types", ["F&B", "Retail"])} onChange={(tenancyType) => onChange({ ...context, tenancyType })} />
        </>
      )}
    </div>
  );
}

/** Sentence endings in the scripted answers, and which sources each one cites. */
const CITE_AFTER: { phrase: string; sources: number[] }[] = [
  { phrase: "start with a Permit to Work.", sources: [0] },
  { phrase: "before a sprinkler is drained.", sources: [1] },
  { phrase: "in the fire safety requirements.", sources: [1] },
  { phrase: "does not pick a winner.", sources: [0, 1] },
  { phrase: "on top of the Permit to Work.", sources: [0] },
  { phrase: "went up from 3 days.", sources: [0] },
  { phrase: "of the Renovation Requirements.", sources: [1] },
  { phrase: "before the sprinkler system is drained.", sources: [0] },
  { phrase: "5 working days ahead.", sources: [0] },
  { phrase: "before the unit is handed back.", sources: [1] },
  { phrase: "renovation starts with a Permit to Work.", sources: [0] },
  { phrase: "Tenant Design Guidelines (F&B).", sources: [1] },
  { phrase: "SFA food shop licence.", sources: [2] },
  { phrase: "of the Fire Safety Requirements.", sources: [0] },
];

function shortClause(clause: string) {
  return clause.replace(/^Clause /, "Cl. ");
}

/** ➗ Filter Chip · Size=sm · Style=Outline Pill · Status=Default. */
const SMALL_CHIP =
  "inline-flex h-[26px] max-w-full items-center gap-1 rounded-full border border-grey-100 bg-grey-25 px-2 text-[11px] leading-[14px] font-bold text-grey-700 hover:border-grey-300 hover:text-black focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none";

/** Empty-chat prompts. Filter Chip lg: 42px, one line. The label does not wrap. */
const PROMPT_CHIP =
  "inline-flex min-h-[42px] max-w-full items-center gap-1 whitespace-nowrap rounded-[6px] border border-grey-100 bg-grey-25 px-2.5 py-3 text-sm leading-[18px] font-bold text-grey-700 hover:border-grey-200 hover:text-black disabled:bg-grey-50 disabled:text-grey-300 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none";

/** One step above the source chip: 32px, 12px type, 12px padding. */
const SOURCE_LIST_CHIP =
  "inline-flex h-8 max-w-full items-center gap-1 rounded-full border border-grey-100 bg-grey-50 px-3 text-xs leading-4 font-bold text-grey-700 hover:border-grey-300 hover:text-black focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none";

function SourcesButton({ sources, open, onOpen, chip = false }: { sources: Source[]; open: boolean; onOpen: () => void; chip?: boolean }) {
  const count = sources.length;
  const label = count === 1 ? "1 Source" : `${count} Sources`;
  if (chip) {
    return (
      <button type="button" aria-expanded={open} onClick={onOpen} className={SOURCE_LIST_CHIP}>
        View sources
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onOpen}
      className="inline-flex h-8 items-center gap-2 rounded-full border border-grey-200 bg-white py-1 pr-3 pl-1.5 text-sm leading-[18px] font-bold text-grey-700 hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
    >
      <span className="flex items-center" aria-hidden>
        {sources.slice(0, 3).map((source, index) => (
          <span
            key={source.id}
            className="relative grid size-6 place-items-center rounded-full border border-white bg-grey-75 text-xs leading-4 font-bold text-grey-600"
            style={{ marginLeft: index === 0 ? 0 : -10, zIndex: index + 1 }}
          >
            {index + 1}
          </span>
        ))}
      </span>
      {label}
    </button>
  );
}

function SourcesPanel({
  sources,
  onClose,
  onOpen,
  more,
  pane,
  onPane,
  search,
  sheet = false,
  /** v50: phone uses the sheet X. Desktop uses the 36px panel close. */
  dlsClose = false,
  className,
}: {
  sources: Source[];
  onClose: () => void;
  onOpen: (id: string, source?: Source) => void;
  more?: DocItem[];
  pane?: "sources" | "accuracy";
  onPane?: (pane: "sources" | "accuracy") => void;
  search?: {
    query: string;
    hits: { doc: DocItem; score: number }[];
    searching: boolean;
    onOpenDoc?: (id: string) => void;
    hideScore?: boolean;
    cited?: Source[];
  };
  sheet?: boolean;
  dlsClose?: boolean;
  className?: string;
}) {
  const accuracy = onPane && pane === "accuracy" && search;
  return (
    <section
      aria-label={accuracy ? "Document Search Accuracy" : "Sources"}
      className={cn(
        "flex-col overflow-hidden bg-white",
        sheet
          ? "fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-3.5rem)] flex-col rounded-t-[var(--radius-2xl)] bg-white pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-light-bg)] desktop:hidden"
          : "hidden desktop:flex desktop:min-h-0 desktop:flex-col",
        className,
      )}
    >
      <header className={cn(sheet && !onPane ? (dlsClose ? "relative flex h-16 items-center px-6" : "relative flex h-16 items-center justify-center px-4") : cn("px-6 pt-6", onPane ? "pb-4" : "pb-2"))}>
        <div className={cn("flex gap-4", sheet && !onPane ? (dlsClose ? "w-full items-center justify-start" : "w-full items-center justify-center") : onPane ? "items-center gap-2" : "items-start")}>
          {onPane ? (
            <div role="tablist" aria-label="Sources panel" className="flex min-w-0 flex-1 gap-1 rounded-full bg-grey-100 p-1">
              {([
                ["sources", "Sources"],
                ["accuracy", "Search Accuracy"],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={pane === id}
                  aria-label={id === "accuracy" ? "Document Search Accuracy" : undefined}
                  onClick={() => onPane(id)}
                  className={cn(
                    "min-w-0 flex-1 truncate rounded-full px-3 py-1.5 text-center text-sm leading-[18px] font-bold focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
                    pane === id ? "bg-white text-black shadow-[0_1px_2px_rgba(18,18,18,0.08)]" : "text-grey-600 hover:text-black",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : (
            <h2 className={cn("min-w-0 font-bold text-black", sheet ? (dlsClose ? "text-left text-base leading-[22px]" : "px-8 text-center text-base leading-[22px] text-[#121212]") : "flex-1 text-[20px] leading-7")}>Sources</h2>
          )}
          {sheet ? (
            <button
              type="button"
              aria-label="Close sources"
              onClick={onClose}
              className={cn(
                "shrink-0 text-black hover:bg-grey-50 active:bg-grey-100 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
                sheet && !onPane
                  ? dlsClose
                    ? "absolute right-4 top-3 grid size-10 place-items-center rounded-[var(--radius-md)]"
                    : "absolute right-4 grid size-6 place-items-center"
                  : "rounded-[var(--radius-md)] p-3",
              )}
            >
              {dlsClose && !onPane ? (
                <ActionButtonIcon src={xClose} className="size-4" />
              ) : (
                <svg width="24" height="24" viewBox="0 0 16 16" fill="none" aria-hidden className={sheet && !onPane ? "size-6" : "size-4"}>
                  <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              )}
            </button>
          ) : dlsClose ? (
            <button
              type="button"
              aria-label="Hide sources"
              title="Hide"
              onClick={onClose}
              className="grid size-9 shrink-0 place-items-center rounded-[var(--radius-md)] border border-grey-300 bg-white text-grey-700 hover:bg-grey-50 active:bg-grey-100 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
            >
              <ActionButtonIcon src={xClose} className="size-5" />
            </button>
          ) : (
            <button
              type="button"
              aria-label="Hide sources"
              title="Hide"
              onClick={onClose}
              className="grid size-5 shrink-0 place-items-center rounded-[var(--radius-sm)] text-grey-700 hover:text-black focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
            >
              <ActionButtonIcon src={xClose} className="size-5" />
            </button>
          )}
        </div>
      </header>
      {accuracy ? (
        <div className="flex min-h-0 flex-1 flex-col">
          {search.query.trim() ? (
            <p className="border-b border-grey-100 px-6 pb-4 text-sm leading-5 text-grey-600">
              Results for <span className="font-bold text-black">“{search.query.trim()}”</span>
            </p>
          ) : null}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">
            {!search.query.trim() ? (
              <EmptySpot image={searchIllustration} title="No search yet" line={search.hideScore ? "Ask a question in the chat to see the sources behind the reply." : "Ask a question in the chat to see ranked documents, scores, and passages."} />
            ) : search.searching && !search.hideScore ? (
              <p className="py-12 text-center text-sm text-grey-400">Searching documents by meaning…</p>
            ) : search.hideScore ? (
              <AccuracyList sources={search.cited ?? []} onOpen={search.onOpenDoc ? (source) => search.onOpenDoc?.(source.id) : undefined} />
            ) : search.hits.length === 0 ? (
              <EmptySpot image={searchIllustration} title="No matching documents" line={`Nothing in the Document Library matches “${search.query.trim()}”.`} />
            ) : (
              <div className="flex flex-col gap-3">
                {search.hits.map(({ doc, score }, index) => (
                  <article key={doc.id} className="flex flex-col gap-2 rounded-[8px] border border-grey-100 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold">#{index + 1} {doc.name}</p>
                        <p className="text-[11px] text-grey-500">{doc.version} · {doc.type} · {doc.owner}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {search.hideScore ? null : <span className="rounded-[4px] border border-grey-200 px-1.5 py-0.5 text-[11px]">Score: {score.toFixed(3)}</span>}
                        {search.onOpenDoc ? (
                          <button type="button" onClick={() => search.onOpenDoc?.(doc.id)} className="text-sm font-bold text-purple-600">View</button>
                        ) : null}
                      </div>
                    </div>
                    <p className="border-l-2 border-purple-300 bg-grey-25 px-2.5 py-1.5 text-xs text-grey-700">{doc.changelog}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
      <>
      {search?.hideScore && search.query.trim() ? (
        <p className="border-b border-grey-100 px-6 pb-4 text-sm leading-5 text-grey-600">
          Results for <span className="font-bold text-black">“{search.query.trim()}”</span>
        </p>
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-2">
        {sources.length === 0 && !(more && more.length > 0) ? (
          <div className="flex-1 px-5">
            <EmptySpot
              image={search?.hideScore && search.query.trim() ? searchIllustration : sourcesIllustration}
              title={search?.hideScore && search.query.trim() ? "No sources on this reply" : "No sources yet"}
              line={search?.hideScore && search.query.trim() ? "This answer did not cite a document or clause." : "Ask a question in the chat. The documents the answer cites appear here."}
            />
          </div>
        ) : null}
        {sources.map((source, index) => {
          const officer = Boolean(search?.onOpenDoc);
          const row = (
            <>
              <span className="w-4 shrink-0 text-xs leading-4 font-bold text-grey-600">{index + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                {officer ? (
                  <button type="button" onClick={() => onOpen(source.id, source)} className="flex flex-col gap-1 text-left">
                    <span className="text-xs leading-4 text-grey-400">{source.version} · {source.page} · {shortClause(source.clause)}</span>
                    <span className="text-base leading-5 font-bold text-black">{source.name}</span>
                    <span className="line-clamp-2 text-sm leading-[18px] text-grey-600">{source.passage}</span>
                  </button>
                ) : (
                  <span className="flex flex-col gap-1">
                    <span className="text-xs leading-4 text-grey-400">{source.version} · {source.page} · {shortClause(source.clause)}</span>
                    <span className="text-base leading-5 font-bold text-black">{source.name}</span>
                    <span className="line-clamp-2 text-sm leading-[18px] text-grey-600">{source.passage}</span>
                  </span>
                )}
                {officer ? (
                  <button
                    type="button"
                    onClick={() => onOpen(source.id, source)}
                    className="w-fit text-sm font-bold text-purple-600 active:text-purple-800"
                  >
                    View
                  </button>
                ) : null}
              </span>
            </>
          );
          const rowClass = cn(
            "flex w-full gap-3 border-b border-grey-100 px-6 py-4 text-left hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
            !(more && more.length > 0) && "last:border-b-0",
          );
          return officer ? (
            <div key={source.id} className={rowClass}>{row}</div>
          ) : (
            <button key={source.id} type="button" onClick={() => onOpen(source.id, source)} className={rowClass}>{row}</button>
          );
        })}
        {more?.map((doc, index) => (
          <button
            key={doc.id}
            type="button"
            onClick={() => onOpen(doc.id)}
            className="flex w-full gap-3 border-b border-grey-100 px-6 py-4 text-left last:border-b-0 hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
          >
            <span className="w-4 shrink-0 text-xs leading-4 font-bold text-grey-600">{sources.length + index + 1}</span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-xs leading-4 text-grey-400">{doc.version} · {doc.type}</span>
              <span className="text-base leading-5 font-bold text-black">{doc.name}</span>
              <span className="line-clamp-2 text-sm leading-[18px] text-grey-600">{doc.changelog}</span>
            </span>
          </button>
        ))}
      </div>
      </>
      )}
    </section>
  );
}

function CitationMarker({ n, source, onOpen }: { n: number; source: Source; onOpen: () => void }) {
  return (
    <button
      type="button"
      aria-label={`Source ${n}: ${source.name}, ${source.clause}. Opens the document at this clause.`}
      onClick={onOpen}
      className="mx-0.5 inline-grid h-4 min-w-4 translate-y-[-2px] place-items-center rounded-full bg-purple-100 px-1 align-middle text-[10px] leading-none font-bold text-purple-700 hover:bg-purple-200 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
    >
      {n}
    </button>
  );
}

type Cite = (indices: number[]) => ReactNode;

/** `**bold**`, and `[[0,1]]` source marks that `cite` turns into pills. Without `cite` the marks are dropped. */
function Rich({ text, cite }: { text: string; cite?: Cite }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|\s*\[\[\d+(?:,\d+)*\]\])/g).map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={index} className="font-bold text-black">{part.slice(2, -2)}</strong>;
        }
        const mark = /\[\[([\d,]+)\]\]/.exec(part);
        if (mark) return <Fragment key={index}>{cite?.(mark[1].split(",").map(Number))}</Fragment>;
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}

/** ➗ Category Chip · Size=sm · Style=Solid Pill, icon off. Sits after the sentence it supports; `+N` counts the other sources. */
function SourcePill({
  sources,
  onOpen,
  preview = false,
  onOpenOne,
  flow1 = false,
}: {
  sources: Source[];
  onOpen: () => void;
  /** v46 and v47: hover opens a Coach Mark for the passage, and steps through the sources on this chip. */
  preview?: boolean;
  onOpenOne?: (source: Source) => void;
  /** v50: phone tap opens the document. Desktop hover card closes on leave, Escape, or a tap outside. */
  flow1?: boolean;
}) {
  const [first, ...rest] = sources;
  const section = (page?: string) => (page && page.toLowerCase() !== "basic" ? page : "");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const tipId = useId();
  const anchorRef = useRef<HTMLButtonElement>(null);
  const showTimer = useRef<number | null>(null);
  const hideTimer = useRef<number | null>(null);
  const [phone, setPhone] = useState(false);
  const current = sources[Math.min(index, sources.length - 1)];

  useEffect(() => {
    if (!flow1) return;
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setPhone(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [flow1]);

  useEffect(() => {
    if (!flow1 || !open || phone) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      setIndex(0);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target)) return;
      if (document.getElementById(tipId)?.contains(target)) return;
      setOpen(false);
      setIndex(0);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [flow1, open, phone, tipId]);

  function showSoon() {
    if (!preview || (flow1 && phone)) return;
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    if (showTimer.current) window.clearTimeout(showTimer.current);
    showTimer.current = window.setTimeout(() => setOpen(true), 200);
  }
  function hideSoon() {
    if (showTimer.current) window.clearTimeout(showTimer.current);
    hideTimer.current = window.setTimeout(() => {
      setOpen(false);
      setIndex(0);
    }, 120);
  }

  useEffect(() => {
    return () => {
      if (showTimer.current) window.clearTimeout(showTimer.current);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, []);

  const [onOwnLine, setOnOwnLine] = useState(false);
  useLayoutEffect(() => {
    const button = anchorRef.current;
    const parent = button?.parentElement;
    if (!button || parent?.tagName !== "P") return;
    const measure = () => {
      const previous = button.style.marginLeft;
      button.style.marginLeft = "0px";
      const wrapped = button.getBoundingClientRect().left - parent.getBoundingClientRect().left <= 1;
      button.style.marginLeft = previous;
      setOnOwnLine((current) => (current === wrapped ? current : wrapped));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  const last = index >= sources.length - 1;
  const card = preview && current ? (
    <DlsTooltip
      id={tipId}
      open={open}
      side="bottom"
      mode="dark"
      interactive
      plain
      anchorRef={anchorRef}
      className="relative w-[320px] rounded-[var(--radius-md)] p-3"
      onMouseEnter={showSoon}
      onMouseLeave={hideSoon}
    >
      <span className="flex flex-col gap-2">
        <span className="truncate text-sm leading-[18px] font-bold text-white">{shortDocument(current.name)}</span>
        <span className="flex flex-col gap-1">
          <span className="flex flex-col gap-1 text-sm leading-[18px] text-grey-200">
            {section(current.page) ? <span>{section(current.page)}</span> : null}
            {current.clause && current.clause !== "Requirement" && current.clause !== current.page ? (
              <span>{current.clause}</span>
            ) : null}
            <span className="line-clamp-4">{current.passage}</span>
          </span>
          <span className="flex items-center justify-between gap-1">
            {sources.length > 1 ? (
              <span className="text-sm leading-[18px] text-white">Page {index + 1} of {sources.length}</span>
            ) : <span />}
            <span className="flex shrink-0 items-center gap-2">
              {flow1 && sources.length > 1 ? (
                <>
                  {/* Buttons/Icon Semi-Rounded · Tertiary (Mono) · md. No fill, no stroke. 24px, 20px caret. White on this dark card. */}
                  <button
                    type="button"
                    aria-label="Previous"
                    disabled={index === 0}
                    onClick={() => setIndex((value) => Math.max(0, value - 1))}
                    className="grid size-6 shrink-0 place-items-center bg-transparent text-white hover:text-grey-200 focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_rgba(158,119,237,0.24)] disabled:text-grey-300 disabled:hover:text-grey-300"
                  >
                    <ActionButtonIcon src={thinkingCaretRight} className="size-5 rotate-180" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next"
                    disabled={last}
                    onClick={() => {
                      if (!last) setIndex((value) => value + 1);
                    }}
                    className="grid size-6 shrink-0 place-items-center bg-transparent text-white hover:text-grey-200 focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_rgba(158,119,237,0.24)] disabled:text-grey-300 disabled:hover:text-grey-300"
                  >
                    <ActionButtonIcon src={thinkingCaretRight} className="size-5" />
                  </button>
                </>
              ) : null}
              {flow1 ? (
                <button
                  type="button"
                  onClick={() => onOpenOne?.(current)}
                  className="inline-flex h-7 shrink-0 items-center rounded-[60px] border border-white bg-transparent px-3 text-sm leading-[18px] font-bold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
                >
                  View
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (sources.length > 1 && !last) {
                      setIndex((value) => value + 1);
                      return;
                    }
                    onOpenOne?.(current);
                  }}
                  className="inline-flex h-7 shrink-0 items-center rounded-[60px] border border-white bg-transparent px-3 text-sm leading-[18px] font-bold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
                >
                  {sources.length > 1 && !last ? "Next" : "View"}
                </button>
              )}
            </span>
          </span>
        </span>
      </span>
    </DlsTooltip>
  ) : null;

  const SourceChip = flow1 ? FilterChip : "button";
  return (
    <>
      <SourceChip
        ref={anchorRef}
        type="button"
        size={flow1 ? "sm" : undefined}
        onClick={() => {
          if (flow1 && phone) {
            if (sources.length === 1 && onOpenOne) onOpenOne(sources[0]);
            else onOpen();
            return;
          }
          if (!preview) onOpen();
          else setOpen(true);
        }}
        onMouseEnter={showSoon}
        onMouseLeave={hideSoon}
        onFocus={showSoon}
        onBlur={hideSoon}
        aria-describedby={preview && open ? tipId : undefined}
        aria-expanded={preview ? open : undefined}
        title={preview ? undefined : sources.map((source) => `${source.name} · ${source.clause}`).join("\n")}
        aria-label={`Source: ${sources.map((source) => preview && section(source.page) ? `${source.name}, ${section(source.page)}` : source.name).join(", ")}`}
        className={cn(
          flow1 ? undefined : SMALL_CHIP,
          onOwnLine ? "mt-2" : "mx-2 my-0.5",
          "align-middle",
          preview ? "max-w-[280px]" : "max-w-[200px]",
        )}
      >
        <span className="min-w-0 truncate">{shortDocument(first.name)}</span>
        {rest.length ? <span className="shrink-0">+{rest.length}</span> : null}
      </SourceChip>
      {card}
    </>
  );
}

function verdictOf(blocks?: AskBlock[]) {
  const block = blocks?.find((item) => item.type === "verdict");
  return block?.type === "verdict" ? block.verdict : undefined;
}

/** Puts Yes / It depends in the reply line. `mark` wraps it for `Rich`. */
function spokenLead(text: string, blocks?: AskBlock[], mark = false) {
  const verdict = verdictOf(blocks);
  if (!verdict) return text;
  return mark ? `**${verdict}.** ${text}` : `${verdict}. ${text}`;
}

function blocksWithSpokenLead(blocks: AskBlock[]) {
  const verdict = verdictOf(blocks);
  if (!verdict) return blocks;
  let used = false;
  return blocks.flatMap((block) => {
    if (block.type === "verdict") return [];
    if (block.type === "text" && !used) {
      used = true;
      return [{ ...block, text: `**${verdict}.** ${block.text}` }];
    }
    return [block];
  });
}

const LIST_PREVIEW = 6;

function ListBlock({ title, items, cite }: { title?: string; items: string[]; cite?: Cite }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, LIST_PREVIEW);
  return (
    <div className="flex flex-col gap-1.5">
      {title ? <p className="text-sm leading-5 font-bold text-grey-700">{title}</p> : null}
      <ul className="flex flex-col gap-1.5">
        {shown.map((item) => (
          <li key={item} className="flex gap-1 text-base leading-6 text-black">
            <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center">
              <span className="size-1.5 rounded-full bg-grey-400" />
            </span>
            <span className="min-w-0"><Rich text={item} cite={cite} /></span>
          </li>
        ))}
      </ul>
      {items.length > LIST_PREVIEW ? (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll((value) => !value)}
          className="w-fit text-sm leading-5 font-bold text-purple-600 hover:underline focus-visible:rounded-[var(--radius-sm)] focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
        >
          {all ? "Show less" : "Show more"}
        </button>
      ) : null}
    </div>
  );
}

function AnswerAction({ label, to }: { label: string; to: "projects" }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const href = to === "projects" ? cutWorksHref(pathname) : pathname;
  return (
    <ActionButton size="sm" className="w-fit" onClick={() => navigate(href)}>
      {label}
    </ActionButton>
  );
}

function ReplyBlock({ block, cite }: { block: AskBlock; cite?: Cite }) {
  switch (block.type) {
    case "verdict":
      return null;
    case "text":
      return <p className="text-base leading-6 text-black"><Rich text={block.text} cite={cite} /></p>;
    case "note":
      return <p className="border-l-2 border-purple-300 pl-3 text-sm leading-5 text-grey-700"><Rich text={block.text} cite={cite} /></p>;
    case "action":
      return <AnswerAction label={block.label} to={block.to} />;
    case "list":
      return <ListBlock title={block.title} items={block.items} cite={cite} />;
    case "steps":
      return (
        <ol className="flex flex-col gap-3">
          {block.items.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-purple-100 text-xs leading-4 font-bold text-purple-700">{index + 1}</span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-base leading-6 font-bold text-black">{step.title}</p>
                {step.text ? <p className="text-sm leading-5 text-grey-700"><Rich text={step.text} cite={cite} /></p> : null}
              </div>
            </li>
          ))}
        </ol>
      );
    case "paths":
      return (
        <div className="flex flex-col gap-2">
          {block.items.map((path) => (
            <div key={path.title} className="rounded-[var(--radius-md)] border border-grey-100 p-3">
              <p className="text-base leading-6 font-bold text-black">{path.title}</p>
              <p className="mt-1 text-sm leading-5 text-grey-700"><Rich text={path.text} cite={cite} /></p>
            </div>
          ))}
        </div>
      );
    case "figure":
      return (
        <p className="text-base leading-5 text-black">
          <span className="font-bold">{block.value}.</span> <Rich text={block.label} cite={cite} />
        </p>
      );
    case "table":
      return (
        <DlsTable className="overflow-hidden rounded-[var(--radius-md)] border border-grey-100">
          <DlsTableHead>
            {block.columns.map((column) => (
              <DlsTh key={column}>{column}</DlsTh>
            ))}
          </DlsTableHead>
          <DlsTableBody>
            {block.rows.map(([label, value]) => (
              <DlsTr key={label}>
                <DlsTd className="font-bold">{label}</DlsTd>
                <DlsTd className="[overflow-wrap:anywhere]">{value}</DlsTd>
              </DlsTr>
            ))}
          </DlsTableBody>
        </DlsTable>
      );
    case "section":
      return (
        <section className="flex flex-col gap-3 border-t border-grey-100 pt-4 first:border-t-0 first:pt-0">
          <h3 className="text-base leading-6 font-bold text-black">{block.title}</h3>
          <ReplyBlocks blocks={blocksWithSpokenLead(block.blocks)} cite={cite} />
        </section>
      );
  }
}

function ReplyBlocks({ blocks, cite, className }: { blocks: AskBlock[]; cite?: Cite; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {blocks.map((block, index) => (
        <ReplyBlock key={index} block={block} cite={cite} />
      ))}
    </div>
  );
}

function FollowUps({ asks, disabled, onAsk }: { asks: string[]; disabled: boolean; onAsk: (ask: string) => void }) {
  return (
    <div className="mt-2 flex flex-col items-start gap-2">
      <p className="text-sm leading-[18px] text-grey-700">You might also ask:</p>
      {asks.map((ask) => (
        <ActionButton
          key={ask}
          variant="tertiary"
          size="sm"
          disabled={disabled}
          onClick={() => onAsk(ask)}
          iconStart={<ActionButtonIcon src={thinkingCaretRight} className="mt-px" />}
          className="h-auto max-w-full items-start justify-start gap-2 text-left whitespace-normal"
        >
          {ask}
        </ActionButton>
      ))}
    </div>
  );
}

function CitedText({ text, sources, onOpen }: { text: string; sources: Source[]; onOpen: (source: Source) => void }) {
  const marks = CITE_AFTER.map((cite) => ({ ...cite, end: text.indexOf(cite.phrase) }))
    .filter((cite) => cite.end >= 0 && cite.sources.every((index) => sources[index]))
    .map((cite) => ({ ...cite, end: cite.end + cite.phrase.length }))
    .sort((a, b) => a.end - b.end);
  if (marks.length === 0) return <>{text}</>;
  let from = 0;
  return (
    <>
      {marks.map((mark) => {
        const chunk = text.slice(from, mark.end);
        from = mark.end;
        return (
          <span key={mark.end}>
            {chunk}
            {mark.sources.map((index) => (
              <CitationMarker key={index} n={index + 1} source={sources[index]} onOpen={() => onOpen(sources[index])} />
            ))}
          </span>
        );
      })}
      {text.slice(from)}
    </>
  );
}

/** One drop from the Kinetic rain illustration (Figma 3563:3378). */
const RAIN_DROP_PATH =
  "M4.941 0.1 L1.442 10.466 C1.02 11.793 0 14.694 0 15.904 C0 17.614 0.599 18.579 1.202 19.243 C2.071 20.199 3.796 20.448 4.94 20.448 C7.272 20.448 7.972 19.831 8.644 19.086 C9.018 18.67 9.767 17.244 9.767 15.904 C9.767 15.01 9.103 12.406 8.018 9.329 C7.149 6.868 5.422 0.326 5.243 0.1 C5.063 -0.125 4.941 0.1 4.941 0.1 Z";

function ButterflyWing({ id }: { id: string }) {
  return (
    <g className="ask-wing">
      <defs>
        <radialGradient id={`${id}-wing`} cx="0" cy="15" r="21" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#d8b4dd" />
          <stop offset="0.55" stopColor="#a98bd0" />
          <stop offset="1" stopColor="#8466c2" />
        </radialGradient>
      </defs>
      <path
        fill={`url(#${id}-wing)`}
        d="M-0.4 9.5C3 6.5 9 2.2 18.6 0.4C19.2 5.2 18.2 10 15.4 13.2C17.6 15.6 17.2 19.8 13.4 23.2C12.2 24.4 11.6 25.8 11.4 27C7.6 25.4 3 22.8 -0.4 19.6Z"
      />
      <path
        fill="#7a5cb8"
        d="M-0.4 9.5C3 6.5 9 2.2 18.6 0.4C18.75 1.5 18.7 2.5 18.5 3.3C10.4 4.4 4.2 7.8 -0.4 11.4Z"
      />
    </g>
  );
}

const THINKING_STEPS = [
  "Reading the question",
  "Searching the tenancy documents",
  "Checking the cited sources",
  "Preparing the answer",
];

function ThinkingSteps({ shown }: { shown: readonly string[] }) {
  return (
    <div className="w-full rounded-[8px] border border-grey-200 bg-white p-3">
      <ul className="flex flex-col gap-2">
        {shown.map((line) => (
          <li key={line} className="flex items-center gap-1">
            <img src={thinkingDot} alt="" width={16} height={16} className="size-4 shrink-0" />
            <span className="text-xs leading-4 text-grey-500">{line}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** v47 wait. A short reply shimmers with no clock. The number appears once the wait passes 3 seconds. */
function ThinkingNow({ paced = false }: { paced?: boolean }) {
  const [elapsed, setElapsed] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => setElapsed(Date.now() - started), 100);
    return () => window.clearInterval(timer);
  }, []);
  const seconds = Math.floor(elapsed / 1000);
  const step = Math.min(THINKING_STEPS.length - 1, Math.floor(elapsed / 700));
  const showClock = paced ? elapsed >= 3000 : seconds > 3;
  const reached = THINKING_STEPS.slice(0, step + 1);
  return (
    <div className="flex w-full flex-col items-start gap-1" role="status">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-[4px] focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
      >
        <img src={thinkingSparkles} alt="" width={16} height={16} className="ask-sparkle-pulse size-4 shrink-0" />
        <span className="ask-shimmer text-xs leading-4">Thinking</span>
        {showClock ? <span className="text-xs leading-4 text-grey-300">· {Math.max(paced ? 3 : 0, seconds)}s</span> : null}
        <img src={open ? thinkingCaretDown : thinkingCaretRight} alt="" width={16} height={16} className="size-4 shrink-0" />
      </button>
      {paced ? (showClock ? <p className="pl-6 text-xs leading-4 text-grey-500">{THINKING_STEPS[step]}</p> : null) : (
        <p className="pl-6 text-xs leading-4 text-grey-500">{THINKING_STEPS[step]}</p>
      )}
      {open ? <ThinkingSteps shown={paced ? reached : THINKING_STEPS} /> : null}
    </div>
  );
}

function ThoughtSummary({ seconds, steps }: { seconds: number; steps?: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const shown = steps && steps.length > 0 ? steps : THINKING_STEPS;
  return (
    <div className="mb-2 flex w-full flex-col items-start gap-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-[4px] focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
      >
        <span className="text-xs leading-4 text-grey-500">Thought for {seconds}s</span>
        <img src={open ? thinkingCaretDown : thinkingCaretRight} alt="" width={16} height={16} className="size-4 shrink-0" />
      </button>
      {open ? <ThinkingSteps shown={shown} /> : null}
    </div>
  );
}

function ExtendedThinking() {
  const [seconds, setSeconds] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const shown = THINKING_STEPS.slice(0, Math.min(THINKING_STEPS.length, 1 + Math.floor(seconds / 8)));
  return (
    <div className="flex w-full flex-col items-start gap-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-[4px] focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
      >
        <img src={thinkingSparkles} alt="" width={16} height={16} className="size-4 shrink-0" />
        <span className="text-xs leading-4 text-grey-500">Thinking...</span>
        <span className="text-xs leading-4 text-grey-300">{seconds}s</span>
        <img src={open ? thinkingCaretDown : thinkingCaretRight} alt="" width={16} height={16} className="size-4 shrink-0" />
      </button>
      {open ? (
        <div className="w-full rounded-[8px] border border-grey-200 bg-white p-3">
          <ul className="flex flex-col gap-2">
            {shown.map((line) => (
              <li key={line} className="flex items-center gap-1">
                <img src={thinkingDot} alt="" width={16} height={16} className="size-4 shrink-0" />
                <span className="text-xs leading-4 text-grey-500">{line}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function ThinkingButterfly() {
  const id = useId().replace(/:/g, "");
  return (
    <span className="relative block h-12 w-[137px]" aria-hidden>
      {[0.24, 0.48, 0.72].map((lag, index) => (
        <span
          key={lag}
          className="ask-butterfly-trail absolute top-0 left-0"
          style={{ animationDelay: `${lag - 8}s, ${index * 0.3}s` }}
        >
          <svg viewBox="0 0 8 8" className="block" style={{ width: 6 - index, height: 6 - index }}>
            <path fill={index === 1 ? "#d8b4dd" : "#a98bd0"} d="M4 0L4.9 3.1L8 4L4.9 4.9L4 8L3.1 4.9L0 4L3.1 3.1Z" />
          </svg>
        </span>
      ))}
      <span className="ask-butterfly absolute top-0 left-0">
        <svg viewBox="0 0 38 28" shapeRendering="geometricPrecision" className="ask-butterfly-bob block h-7 w-[38px] overflow-visible">
          <g transform="matrix(-1 0 0 1 19 0.5)">
            <ButterflyWing id={`${id}l`} />
          </g>
          <g transform="translate(19 0.5)">
            <ButterflyWing id={`${id}r`} />
          </g>
        </svg>
      </span>
    </span>
  );
}

/** Reveals the answer a few words at a time, like a streamed reply. */
function StreamText({ text, onDone, onProgress }: { text: string; onDone: () => void; onProgress?: (shown: string) => void }) {
  const words = text.split(/(\s+)/);
  const [count, setCount] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? words.length : 0,
  );
  const done = useRef(onDone);
  const progress = useRef(onProgress);
  done.current = onDone;
  progress.current = onProgress;
  useEffect(() => {
    progress.current?.(words.slice(0, count).join(""));
    if (count >= words.length) {
      done.current();
      return;
    }
    const timer = window.setTimeout(() => setCount((value) => Math.min(words.length, value + 3)), 32);
    return () => window.clearTimeout(timer);
  }, [count, words.length]);
  return <>{words.slice(0, count).join("")}</>;
}

function MessageChatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="2 2 20 20" fill="none" aria-hidden className={className}>
      <path
        fill="currentColor"
        d="M16.2412 2C17.0462 1.99999 17.7108 1.99975 18.252 2.04297C18.8138 2.08785 19.3303 2.18427 19.8154 2.42578C20.568 2.8006 21.18 3.39919 21.5635 4.13477C21.8108 4.6092 21.9101 5.1146 21.9561 5.66406C22.0003 6.19298 22 6.84227 22 7.62891V12.9883C22 13.7751 22.0003 14.4251 21.9561 14.9541C21.9101 15.5036 21.8108 16.009 21.5635 16.4834C21.18 17.2189 20.5679 17.8166 19.8154 18.1914C19.3302 18.433 18.8139 18.5303 18.252 18.5752C17.7108 18.6184 17.0462 18.6182 16.2412 18.6182H13.6836C13.0197 18.6182 12.8263 18.6229 12.6504 18.6582C12.4739 18.6936 12.303 18.7519 12.1426 18.832C11.9826 18.9119 11.8282 19.0261 11.3096 19.4316L8.89648 21.3193C8.71289 21.463 8.52585 21.6095 8.36133 21.7158C8.20394 21.8175 7.89877 21.9995 7.50195 22C7.04518 22.0005 6.61311 21.7972 6.32812 21.4482C6.08047 21.145 6.03465 20.798 6.01758 20.6143C5.99977 20.4222 5.99995 20.1878 6 19.958V18.6104C5.60819 18.5977 5.27231 18.5649 4.96484 18.4844C3.58448 18.1228 2.50659 17.0691 2.13672 15.7197C1.99967 15.2197 1.99957 14.6425 2 13.8652V7.62891C1.99999 6.84227 1.99975 6.19298 2.04395 5.66406C2.08987 5.1146 2.18827 4.60919 2.43555 4.13477C2.819 3.39909 3.43104 2.80067 4.18359 2.42578C4.6689 2.18406 5.18599 2.08787 5.74805 2.04297C6.28924 1.99975 6.95382 1.99999 7.75879 2H16.2412ZM7.7998 3.95508C6.94337 3.95508 6.36118 3.95625 5.91113 3.99219C5.47272 4.0272 5.2482 4.09007 5.0918 4.16797C4.71552 4.35541 4.4095 4.65463 4.21777 5.02246C4.13809 5.17535 4.07293 5.3947 4.03711 5.82324C4.00034 6.2632 4 6.83266 4 7.66992V13.7305C4 14.7024 4.0088 14.9966 4.06836 15.2139C4.25329 15.8885 4.79224 16.4159 5.48242 16.5967C5.70469 16.6549 6.00585 16.6631 7 16.6631C7.55228 16.6631 8 17.1008 8 17.6406V19.5166L10.0605 17.9053C10.0833 17.8875 10.1058 17.8699 10.1279 17.8525C10.5499 17.5223 10.8689 17.2724 11.2324 17.0908C11.5533 16.9306 11.8951 16.814 12.248 16.7432C12.648 16.6629 13.057 16.6629 13.5977 16.6631H16.2002C17.0566 16.6631 17.6388 16.6619 18.0889 16.626C18.5273 16.591 18.7518 16.5281 18.9082 16.4502C19.2845 16.2628 19.5905 15.9635 19.7822 15.5957C19.8619 15.4428 19.9261 15.2234 19.9619 14.7949C19.9987 14.3549 20 13.7856 20 12.9482V7.66992C20 6.83261 19.9987 6.26321 19.9619 5.82324C19.9261 5.39472 19.8619 5.17535 19.7822 5.02246C19.5905 4.65464 19.2845 4.35541 18.9082 4.16797C18.7518 4.09007 18.5273 4.0272 18.0889 3.99219C17.6388 3.95624 17.0566 3.95508 16.2002 3.95508H7.7998Z"
      />
    </svg>
  );
}

function ClarificationCard({
  clarify,
  settled,
  hideSettled = false,
  autoSend = false,
  library = false,
  onStage,
  onMove,
  onSubmit,
}: {
  clarify: AskClarify;
  settled: boolean;
  hideSettled?: boolean;
  /** Last answer sends the set. There is no Submit button. */
  autoSend?: boolean;
  /** v50: Previous and Next are Text Semi-Rounded, Tertiary (Colored), sm. */
  library?: boolean;
  onStage: (stepIndex: number, choice: string) => void;
  onMove: (cursor: number) => void;
  onSubmit: () => void;
}) {
  const steps = clarifySteps();
  const answers = steps.map((_, index) => clarify.answers?.[index] ?? "");
  const ready = answers.every((item) => item);
  useEffect(() => {
    if (!autoSend || settled || !ready) return;
    onSubmit();
  }, [autoSend, settled, ready, onSubmit]);
  if (settled) {
    if (answers.some((item) => !item) || hideSettled) return null;
    return (
      <div className="mt-3 rounded-[var(--radius-sm)] border border-grey-100 bg-white p-4">
        <p className="text-base leading-5 font-bold text-black">Clarification questions</p>
        <div className="mt-4 flex flex-col gap-4">
          {steps.map((step, index) => (
            <div key={step.field}>
              <p className="text-base leading-5 text-black">{step.prompt}</p>
              <p className="mt-1 text-sm leading-[18px] font-bold text-black">{answers[index] === "Skip" ? "Skipped" : answers[index]}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }
  const view = Math.min(steps.length - 1, Math.max(0, clarify.cursor ?? 0));
  const step = steps[view];
  const picked = answers[view];
  const last = view === steps.length - 1;
  return (
    <div className="mt-3 rounded-[var(--radius-sm)] border border-grey-100 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-base leading-5 font-bold text-black">{step.prompt}</p>
        {library ? (
          <p className="shrink-0 text-xs leading-4 tabular-nums text-grey-500">{view + 1} of {steps.length}</p>
        ) : (
        <div className="flex shrink-0 items-center gap-1 text-sm leading-[18px] text-grey-500">
          <button
            type="button"
            aria-label="Previous question"
            disabled={view === 0}
            onClick={() => onMove(view - 1)}
            className="grid size-7 place-items-center rounded-[var(--radius-sm)] hover:bg-grey-50 hover:text-black focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
          >
            <ActionButtonIcon src={thinkingCaretRight} className="size-4 -scale-x-100" />
          </button>
          <span className="tabular-nums">{view + 1} of {steps.length}</span>
          <button
            type="button"
            aria-label="Next question"
            disabled={!picked || last}
            onClick={() => onMove(view + 1)}
            className="grid size-7 place-items-center rounded-[var(--radius-sm)] hover:bg-grey-50 hover:text-black focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
          >
            <ActionButtonIcon src={thinkingCaretRight} className="size-4" />
          </button>
        </div>
        )}
      </div>
      <ClarifyOptions
        key={step.field}
        options={step.options}
        selected={picked}
        onPick={(choice) => onStage(step.index, choice)}
      />
      {last && !autoSend ? (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            disabled={!ready}
            onClick={onSubmit}
            className="inline-flex h-8 items-center rounded-[var(--radius-md)] bg-purple-600 px-3 text-sm leading-[18px] font-bold text-white hover:bg-purple-700 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
          >
            Submit
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ClarifyOptions({ options, selected, onPick }: { options: string[]; selected: string; onPick: (choice: string) => void }) {
  const custom = selected && selected !== "Skip" && !options.includes(selected) ? selected : "";
  const [elseText, setElseText] = useState(custom);
  const [elseOn, setElseOn] = useState(false);
  function sendElse() {
    const text = elseText.trim();
    if (text) onPick(text);
  }
  return (
    <div className="mt-2 flex flex-col gap-1">
      {options.map((option, index) => {
        const on = selected === option;
        return (
        <button
          key={option}
          type="button"
          aria-pressed={on}
          onClick={() => onPick(option)}
          className={cn(
            "group flex items-center gap-3 border-b border-grey-100 px-2 py-3 text-left hover:rounded-[var(--radius-sm)] hover:border-transparent hover:bg-grey-50 focus-visible:rounded-[var(--radius-sm)] focus-visible:border-transparent focus-visible:bg-grey-50 focus-visible:outline-none",
            on && "rounded-[var(--radius-sm)] border-transparent bg-grey-50",
          )}
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-[var(--radius-md)] border border-grey-100 bg-grey-50 text-sm leading-[18px] font-bold text-grey-500 group-hover:bg-white group-hover:text-black group-focus-visible:bg-white group-focus-visible:text-black">{index + 1}</span>
          <span className={cn("min-w-0 flex-1 text-base leading-5 text-black", on && "font-bold")}>{option}</span>
          {on ? <ActionButtonIcon src={tickIcon} className="shrink-0" /> : null}
        </button>
        );
      })}
      <div className="flex items-center justify-between gap-3 px-2 py-3">
        <label className="group flex min-w-0 flex-1 items-center gap-3">
          <span
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-[var(--radius-md)] border border-grey-300 bg-grey-25/10 text-grey-400 group-hover:bg-grey-50",
              elseOn && "shadow-[0_0_0_4px_rgba(204,204,204,0.24)]",
            )}
          >
            <ActionButtonIcon src={editIcon} />
          </span>
          <input
            value={elseText}
            onChange={(event) => setElseText(event.target.value)}
            onFocus={() => setElseOn(true)}
            onBlur={() => setElseOn(false)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              sendElse();
            }}
            placeholder="Something else"
            aria-label="Type your own answer"
            className="min-w-0 flex-1 bg-transparent text-base leading-5 text-black outline-none placeholder:text-grey-300"
          />
        </label>
        <button
          type="button"
          onClick={() => onPick("Skip")}
          className="inline-flex h-7 shrink-0 items-center rounded-[var(--radius-md)] border border-grey-300 bg-grey-25/10 px-3 text-sm leading-[18px] font-bold text-grey-700 hover:bg-grey-50 focus-visible:shadow-[0_0_0_4px_rgba(204,204,204,0.24)] focus-visible:outline-none"
        >
          Skip
        </button>
      </div>
    </div>
  );
}

function ProjectOfficerCard() {
  return (
    <Link
      to={`/contacts#${PROJECT_OFFICER.id}`}
      className="mt-3 flex max-w-[480px] items-start gap-2 rounded-[var(--radius-md)] border border-grey-100 bg-white px-3 py-2 hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
    >
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-grey-100 text-[10px] leading-4 font-bold text-grey-700" aria-hidden>
        {PROJECT_OFFICER.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm leading-5 font-bold text-black">{PROJECT_OFFICER.name}</span>
        <span className="block truncate text-xs leading-4 text-grey-500">{PROJECT_OFFICER.role}</span>
        <span className="block truncate text-xs leading-4 text-grey-500" title={PROJECT_OFFICER.email}>{PROJECT_OFFICER.email}</span>
      </span>
      <span className="shrink-0 self-center text-sm leading-[18px] font-bold text-purple-600">Get in Touch</span>
    </Link>
  );
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const DOWN_REASONS = ["Wrong answer", "Not what I asked", "Missing details", "Something else"] as const;
const UP_REASONS = ["Answered My Question", "I Know What to Do Next"] as const;

function chosenThumb(feedback: Message["feedback"]): "up" | "down" | undefined {
  if (!feedback) return undefined;
  if (feedback.up && feedback.down) return feedback.vote === "down" ? "down" : "up";
  if (feedback.up) return "up";
  if (feedback.down) return "down";
  return feedback.vote;
}

function thumbOn(feedback: Message["feedback"], side: "up" | "down") {
  return chosenThumb(feedback) === side;
}

function ActionTip({
  label,
  children,
}: {
  label: string;
  children: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>;
}) {
  const tipId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  if (!isValidElement(children)) return children;
  return (
    <span className="relative inline-flex">
      {cloneElement(children, {
        ref: buttonRef,
        "aria-describedby": open ? tipId : undefined,
        onMouseEnter: () => setOpen(true),
        onMouseLeave: () => setOpen(false),
        onFocus: () => setOpen(true),
        onBlur: () => setOpen(false),
      })}
      <DlsTooltip id={tipId} open={open} side="top" anchorRef={buttonRef}>
        {label}
      </DlsTooltip>
    </span>
  );
}

function AnswerActions({
  text,
  time,
  checkSearch,
  onReport,
  flagged = false,
  feedback,
  onFeedback,
  onRetry,
  independent = false,
}: {
  text: string;
  time: string | null;
  checkSearch?: { onOpen: () => void };
  onReport?: () => void;
  flagged?: boolean;
  feedback?: Message["feedback"];
  onFeedback?: (feedback: Message["feedback"]) => void;
  onRetry?: () => void;
  /** v50: each thumb stands on its own, and thumbs-up has two choices a lost person can score. */
  independent?: boolean;
}) {
  const tipId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hover = useRef(false);
  const timer = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [tip, setTip] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteSide, setNoteSide] = useState<"up" | "down" | null>(null);
  const [note, setNote] = useState(feedback?.note ?? "");
  const [reason, setReason] = useState(feedback?.reason ?? "");
  const rowRef = useRef<HTMLDivElement>(null);
  const noteTitleId = useId();

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
    window.speechSynthesis?.cancel();
  }, []);

  function listen() {
    if (!window.speechSynthesis) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  const copy = async () => {
    const ok = await writeClipboard(text);
    if (!ok) return;
    setCopied(true);
    setTip(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setCopied(false);
      if (!hover.current) setTip(false);
    }, 2000);
  };

  function vote(next: "up" | "down") {
    if (!onFeedback) return;
    if (chosenThumb(feedback) === next) {
      onFeedback(undefined);
      setNoteOpen(false);
      setNoteSide(null);
      return;
    }
    onFeedback(independent ? (next === "up" ? { up: {} } : { down: {} }) : { vote: next });
    setNote("");
    setReason("");
    setNoteSide(next);
    setNoteOpen(true);
  }

  const noteReady = Boolean(reason || note.trim());

  function sendNote() {
    if (!onFeedback || !feedback) return;
    if (independent && noteSide) {
      const detail = noteReady
        ? { reason: reason || undefined, note: note.trim() || undefined }
        : {};
      onFeedback(noteSide === "up" ? { up: detail } : { down: detail });
      setNoteOpen(false);
      return;
    }
    if (!noteReady) return;
    onFeedback({
      vote: feedback.vote,
      reason: feedback.vote === "down" && reason ? reason : undefined,
      note: note.trim() || undefined,
    });
    setNoteOpen(false);
  }

  const asking = independent ? noteSide : feedback?.vote;
  const choiceList = asking === "up" && independent ? UP_REASONS : asking === "down" ? DOWN_REASONS : null;
  const noteTitle = asking === "up" ? "What was useful?" : "What was not useful?";
  const noteChoices = choiceList ? (
    <div className="flex flex-wrap gap-2">
      {choiceList.map((item) => {
        const on = reason === item;
        return (
          <FilterChip key={item} selected={on} onClick={() => setReason(on ? "" : item)} className="whitespace-nowrap">
            {item}
          </FilterChip>
        );
      })}
    </div>
  ) : null;
  const noteCard = onFeedback && noteOpen && feedback && asking ? (
    <TempoModal
      onClose={() => setNoteOpen(false)}
      titleId={noteTitleId}
      title={noteTitle}
      subtitle="Your feedback helps the team improve TeMPo’s answers."
    >
      {noteChoices}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={asking === "up" ? "useful-note" : "not-useful-note"} className="text-base leading-5 font-bold text-black">
          Add a note <span className="font-normal text-grey-500">(optional)</span>
        </label>
        <textarea
          id={asking === "up" ? "useful-note" : "not-useful-note"}
          value={note}
          placeholder="Tell the team anything else that would help."
          onChange={(event) => setNote(event.target.value)}
          className="h-[72px] w-full resize-none rounded-[var(--radius-md)] border border-grey-200 bg-white px-3 py-3 text-sm leading-[18px] text-black placeholder:text-grey-300 focus-visible:border-purple-600 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
        />
      </div>
      <ModalActions>
        <ActionButton variant="secondaryMono" className={MODAL_BUTTON} onClick={() => setNoteOpen(false)}>
          Cancel
        </ActionButton>
        <ActionButton className={MODAL_BUTTON} onClick={sendNote} disabled={!independent && !noteReady}>
          Send
        </ActionButton>
      </ModalActions>
    </TempoModal>
  ) : null;

  const feedIcon = "grid size-4 shrink-0 place-items-center text-grey-700 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none";
  const Hit = "button";
  const hitClass = (on?: boolean) => cn(feedIcon, on && "text-purple-600");

  if (onRetry) {
    return (
      <>
      {/* Actions 3374:2475: 16px icons, 12px between them, including before the time. */}
      <div ref={rowRef} className="flex items-center gap-3">
        <ActionTip label={copied ? "Copied" : "Copy"}>
          <Hit type="button" aria-label={copied ? "Copied" : "Copy"} onClick={() => void copy()} className={hitClass()}>
            {copied ? <ActionButtonIcon src={tickIcon} /> : <ActionButtonIcon src={actionCopyIcon} />}
          </Hit>
        </ActionTip>
        {independent ? null : (
        <ActionTip label={speaking ? "Stop reading" : "Read aloud"}>
          <Hit type="button" aria-pressed={speaking} aria-label={speaking ? "Stop reading" : "Read aloud"} onClick={listen} className={hitClass()}>
            <ActionButtonIcon src={actionVolumeIcon} />
          </Hit>
        </ActionTip>
        )}
        <ActionTip label="Try again">
          <Hit type="button" aria-label="Try again" onClick={onRetry} className={hitClass()}>
            <ActionButtonIcon src={actionRefreshIcon} />
          </Hit>
        </ActionTip>
        {independent && onFeedback ? (
          <>
            <ActionTip label="Useful">
              <Hit
                type="button"
                aria-pressed={thumbOn(feedback, "up")}
                aria-label="Useful"
                onClick={() => vote("up")}
                className={hitClass(thumbOn(feedback, "up"))}
              >
                <ActionButtonIcon src={thumbOn(feedback, "up") ? thumbsUpSolid : thumbsUpOutline} />
              </Hit>
            </ActionTip>
            <ActionTip label="Not useful">
              <Hit
                type="button"
                aria-pressed={thumbOn(feedback, "down")}
                aria-label="Not useful"
                onClick={() => vote("down")}
                className={hitClass(thumbOn(feedback, "down"))}
              >
                <ActionButtonIcon src={thumbOn(feedback, "down") ? thumbsDownSolid : thumbsDownOutline} />
              </Hit>
            </ActionTip>
          </>
        ) : null}
        {onReport ? (
          <ActionTip label={flagged ? "Flagged" : "Flag this reply"}>
            <Hit
              type="button"
              aria-pressed={flagged}
              aria-label={flagged ? "Flagged" : "Flag this reply"}
              onClick={onReport}
              className={hitClass(flagged)}
            >
              <ActionButtonIcon src={flagged ? flagSolid : flagOutline} />
            </Hit>
          </ActionTip>
        ) : null}
        {time ? <span className="text-xs leading-4 text-grey-500">{time}</span> : null}
      </div>
      {independent ? noteCard : null}
      </>
    );
  }

  return (
    <>
    <div ref={rowRef} className="flex min-h-7 items-center gap-3 text-grey-700">
      <span className="relative inline-flex">
        <button
          ref={buttonRef}
          type="button"
          aria-label={copied ? "Copied" : "Copy"}
          aria-describedby={tip ? tipId : undefined}
          onClick={() => void copy()}
          onMouseEnter={() => {
            hover.current = true;
            setTip(true);
          }}
          onMouseLeave={() => {
            hover.current = false;
            if (!copied) setTip(false);
          }}
          onFocus={() => setTip(true)}
          onBlur={() => {
            if (!copied) setTip(false);
          }}
          className="grid size-7 place-items-center rounded-[var(--radius-sm)] text-grey-500 hover:bg-grey-50 hover:text-purple-600 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
        >
          {copied ? <ActionButtonIcon src={tickIcon} /> : <ActionButtonIcon src={actionCopyIcon} />}
        </button>
        <DlsTooltip id={tipId} open={tip} side="top" anchorRef={buttonRef}>
          {copied ? "Copied" : "Copy"}
        </DlsTooltip>
      </span>
      {onFeedback ? (
        <>
          <ActionTip label="Useful">
            <button
              type="button"
              aria-pressed={thumbOn(feedback, "up")}
              aria-label="Useful"
              onClick={() => vote("up")}
              className={cn(
                "grid size-7 place-items-center rounded-[var(--radius-sm)] text-grey-500 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
                independent ? "hover:bg-grey-50 active:bg-grey-100" : "hover:bg-grey-50 hover:text-purple-600",
                thumbOn(feedback, "up") && "text-purple-600",
              )}
            >
              <ActionButtonIcon src={thumbOn(feedback, "up") ? thumbsUpSolid : thumbsUpOutline} />
            </button>
          </ActionTip>
          <ActionTip label="Not useful">
            <button
              type="button"
              aria-pressed={thumbOn(feedback, "down")}
              aria-label="Not useful"
              onClick={() => vote("down")}
              className={cn(
                "grid size-7 place-items-center rounded-[var(--radius-sm)] text-grey-500 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
                independent ? "hover:bg-grey-50 active:bg-grey-100" : "hover:bg-grey-50 hover:text-purple-600",
                thumbOn(feedback, "down") && "text-purple-600",
              )}
            >
              <ActionButtonIcon src={thumbOn(feedback, "down") ? thumbsDownSolid : thumbsDownOutline} />
            </button>
          </ActionTip>
        </>
      ) : null}
      {onRetry ? (
        <ActionTip label="Try again">
          <button
            type="button"
            aria-label="Try again"
            onClick={onRetry}
            className="grid size-7 place-items-center rounded-[var(--radius-sm)] text-grey-500 hover:bg-grey-50 hover:text-purple-600 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
          >
            <ActionButtonIcon src={refreshRestartIcon} />
          </button>
        </ActionTip>
      ) : null}
      {onReport ? <ReportAction pressed={flagged} onOpen={onReport} /> : null}
      {time ? <span className="text-xs leading-4 text-grey-500">{time}</span> : null}
      {checkSearch ? (
        <button
          type="button"
          onClick={checkSearch.onOpen}
          className="inline-flex h-7 items-center gap-1.5 rounded-full border border-grey-200 bg-white px-2.5 text-xs leading-4 font-bold text-grey-700 hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
        >
          <ActionButtonIcon src={fileSearchIcon} />
          Check search
        </button>
      ) : null}
    </div>
    {noteCard}
    </>
  );
}

function ReportAction({ pressed, onOpen }: { pressed: boolean; onOpen: () => void }) {
  const tipId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [tip, setTip] = useState(false);
  return (
    <span className="relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        aria-pressed={pressed}
        aria-label={pressed ? "Flagged" : "Flag this reply"}
        aria-describedby={tip ? tipId : undefined}
        onClick={onOpen}
        onMouseEnter={() => setTip(true)}
        onMouseLeave={() => setTip(false)}
        onFocus={() => setTip(true)}
        onBlur={() => setTip(false)}
        className={cn(
          "grid size-7 place-items-center rounded-[var(--radius-sm)] text-grey-500 hover:bg-grey-50 hover:text-purple-600 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
          pressed && "text-purple-600",
        )}
      >
        <ActionButtonIcon src={pressed ? flagSolid : flagOutline} />
      </button>
      <DlsTooltip id={tipId} open={tip} side="top" anchorRef={buttonRef}>
        {pressed ? "Flagged" : "Flag this reply"}
      </DlsTooltip>
    </span>
  );
}

function ReportDialog({
  reply,
  flagged: initialFlagged,
  onClose,
  onSubmit,
  dls = false,
  inputs = false,
}: {
  reply: ReportedReply;
  flagged: string[];
  onClose: () => void;
  onSubmit: (report: AskReport) => void;
  /** Runway Modal, Type=Checkboxes. v48 and v49. */
  dls?: boolean;
  /** v50: the reason marks are the Inputs checkbox. */
  inputs?: boolean;
}) {
  const titleId = useId();
  const noteId = useId();
  const reasonsId = useId();
  const [reasons, setReasons] = useState<string[]>(() => {
    if (reply.kind === "conflict") return ["The documents disagree with each other"];
    if (initialFlagged.length > 0) return ["A source is missing, or the wrong one was used"];
    return [];
  });
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [result, setResult] = useState<"sent" | "failed">("sent");
  const toggle = (list: string[], value: string) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  const ready = reasons.length > 0;
  if (sent && inputs) {
    return (
      <SendTeamDialog
        outcome={result}
        onClose={onClose}
        onRetry={() => {
          onSubmit({ reasons, flagged: initialFlagged, note });
          setResult("sent");
        }}
      />
    );
  }
  if (dls) {
    const submit = () => {
      onSubmit({ reasons, flagged: initialFlagged, note });
      setSent(true);
    };
    return (
      <DlsCheckboxModal titleId={titleId} title={sent ? "Sent to the team" : "Flag this reply"} subtitle={sent ? "We’ll email this reply so the team can look into it." : "Choose what went wrong. We’ll email the team with this reply so they can look into it."} onClose={onClose}>
        {sent ? null : (
          <div className="flex flex-col gap-5 px-6">
            <div className="flex flex-col gap-3">
              <p id={reasonsId} className="text-sm leading-5 font-bold text-black">What’s wrong with this reply?</p>
              <div role="group" aria-labelledby={reasonsId} className="flex flex-col gap-3">
                {REPORT_REASONS.map((reason) => {
                  const on = reasons.includes(reason);
                  if (inputs) {
                    return (
                      <DlsCheckbox key={reason} checked={on} onChange={() => setReasons((current) => toggle(current, reason))}>
                        {reason}
                      </DlsCheckbox>
                    );
                  }
                  return (
                    <label key={reason} className="flex cursor-pointer items-start gap-2">
                      <span className="relative mt-0.5 grid size-4 shrink-0 place-items-center">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => setReasons((current) => toggle(current, reason))}
                          className="peer absolute inset-0 cursor-pointer opacity-0"
                        />
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-0 rounded-[var(--radius-sm)] border border-grey-300 bg-white peer-checked:border-purple-600 peer-checked:bg-purple-600 peer-focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
                        />
                        <ActionButtonIcon src={tickIcon} className="pointer-events-none relative size-3 opacity-0 peer-checked:opacity-100" />
                      </span>
                      <span className="text-sm leading-5 text-black">{reason}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor={noteId} className="text-sm leading-[18px] font-bold text-black">
                Add a note <span className="font-normal text-grey-500">(optional)</span>
              </label>
              <textarea
                id={noteId}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Tell the team anything else that would help."
                className="h-[72px] w-full resize-none rounded-[var(--radius-sm)] border border-grey-200 bg-white px-3 py-3 text-base leading-5 text-black placeholder:text-grey-300 focus-visible:border-purple-600 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
              />
            </div>
          </div>
        )}
        <div className="flex flex-col gap-3 px-4 pt-6 pb-4 tablet:flex-row tablet:px-6 tablet:pt-8 tablet:pb-6">
          {sent ? (
            <ActionButton className="h-10 w-full tablet:ml-auto tablet:h-11 tablet:w-auto" onClick={onClose}>Close</ActionButton>
          ) : (
            <>
              <ActionButton variant="secondary" className="order-2 h-10 w-full tablet:order-1 tablet:h-11 tablet:min-w-0 tablet:flex-1" onClick={onClose}>Cancel</ActionButton>
              <ActionButton className="order-1 h-10 w-full tablet:order-2 tablet:h-11 tablet:min-w-0 tablet:flex-1" disabled={!ready} onClick={submit}>Submit</ActionButton>
            </>
          )}
        </div>
      </DlsCheckboxModal>
    );
  }
  if (sent) {
    return (
      <TempoModal
        onClose={onClose}
        titleId={titleId}
        title="Sent to the team"
        subtitle="We’ll email this reply so the team can look into it."
      >
        <ModalActions>
          <ActionButton className={MODAL_BUTTON} onClick={onClose}>
            Close
          </ActionButton>
        </ModalActions>
      </TempoModal>
    );
  }
  return (
    <TempoModal
      onClose={onClose}
      titleId={titleId}
      title="Flag this reply"
      subtitle="Choose what went wrong. We’ll email the team with this reply so they can look into it."
    >
        <div className="flex flex-col gap-3">
          <p id={reasonsId} className="text-base leading-5 font-bold text-black">What’s wrong with this reply?</p>
          <div role="group" aria-labelledby={reasonsId} className="flex flex-col gap-3">
            {REPORT_REASONS.map((reason) => {
              const on = reasons.includes(reason);
              return (
                <label key={reason} className="flex cursor-pointer items-center gap-3">
                  <span className="relative grid size-4 shrink-0 place-items-center">
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => setReasons((current) => toggle(current, reason))}
                      className="peer absolute inset-0 cursor-pointer opacity-0"
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 rounded-[var(--radius-sm)] border border-grey-300 bg-white peer-checked:border-purple-600 peer-checked:bg-purple-600 peer-focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
                    />
                    <ActionButtonIcon src={tickIcon} className="pointer-events-none relative size-3 opacity-0 peer-checked:opacity-100" />
                  </span>
                  <span className="text-sm leading-[18px] text-black">{reason}</span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={noteId} className="text-base leading-5 font-bold text-black">
            Add a note <span className="font-normal text-grey-500">(optional)</span>
          </label>
          <textarea
            id={noteId}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Tell the team anything else that would help."
            className="h-[72px] w-full resize-none rounded-[var(--radius-md)] border border-grey-200 bg-white px-3 py-3 text-sm leading-[18px] text-black placeholder:text-grey-300 focus-visible:border-purple-600 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
          />
        </div>
        <ModalActions>
          <ActionButton variant="secondaryMono" className={MODAL_BUTTON} onClick={onClose}>
            Cancel
          </ActionButton>
          <ActionButton
            className={MODAL_BUTTON}
            disabled={!ready}
            onClick={() => {
              onSubmit({ reasons, flagged: initialFlagged, note });
              setSent(true);
            }}
          >
            Submit
          </ActionButton>
        </ModalActions>
    </TempoModal>
  );
}

function chatSnippet(thread: Thread, query: string) {
  const q = query.trim().toLowerCase();
  const matches = thread.messages.filter((item) => item.text?.toLowerCase().includes(q));
  const message = [...matches].reverse().find((item) => item.role === "assistant") ?? matches[matches.length - 1];
  const text = message?.text ?? thread.title;
  const at = text.toLowerCase().indexOf(q);
  if (at < 0) return text.slice(0, 80);
  const start = Math.max(0, at - 24);
  const slice = text.slice(start, start + 80).replace(/\s+/g, " ").trim();
  return `${start > 0 ? "…" : ""}${slice}`;
}

function Marked({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={index} className="bg-purple-100 text-inherit">{part}</mark>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

const NAV_CHAT_CAP = 5;

function NavShowMore({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center pt-2 pr-3 pb-3 pl-3 text-sm leading-[18px] font-bold text-grey-700 hover:text-black focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
    >
      <span className="pr-2 pl-0.5">
        <img src={thinkingCaretDown} alt="" className="size-4" />
      </span>
      Show more
    </button>
  );
}

function NavChatRail({
  searchable,
  searchOpen,
  chatQuery,
  setChatQuery,
  onToggleSearch,
  onCloseSearch,
  onHide,
  onDismiss,
  onNew,
  projectsHref,
  threads,
  query,
  activeId,
  generatingId,
  onOpen,
  onDelete,
  onPin,
  onRename,
  renamingId,
  renameDraft,
  setRenameDraft,
  setRenamingId,
  commitRename,
  renameCancel,
  pinnedOpen,
  recentOpen,
  onPinnedMore,
  onRecentMore,
  libraryToggle,
  dlsToggle,
  menuTab = false,
}: {
  searchable?: boolean;
  searchOpen: boolean;
  chatQuery: string;
  setChatQuery: (value: string) => void;
  onToggleSearch: () => void;
  onCloseSearch: () => void;
  onHide?: () => void;
  onDismiss?: () => void;
  onNew?: () => void;
  projectsHref?: string;
  threads: Thread[];
  query: string;
  activeId: string | null;
  generatingId: string | null;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onPin?: (id: string) => void;
  onRename?: (id: string, title: string) => void;
  renamingId: string | null;
  renameDraft: string;
  setRenameDraft: (value: string) => void;
  setRenamingId: (id: string | null) => void;
  commitRename: (thread: Thread) => void;
  renameCancel: { current: boolean };
  pinnedOpen: boolean;
  recentOpen: boolean;
  onPinnedMore: () => void;
  onRecentMore: () => void;
  libraryToggle: boolean;
  dlsToggle: boolean;
  /** `_unpublished base/menu tabs/desktop`. v50 chat list. */
  menuTab?: boolean;
}) {
  const iconButton = "grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] text-grey-700 hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none";
  const pinned = onPin ? threads.filter((thread) => thread.pinned) : [];
  const recent = onPin ? threads.filter((thread) => !thread.pinned) : threads;
  const shown = (group: Thread[], open: boolean) => (query || open ? group : group.slice(0, NAV_CHAT_CAP));
  function row(thread: Thread) {
    const active = thread.id === activeId;
    const menu = onPin && onRename ? (
      <span className={cn("absolute top-1/2 right-3 -translate-y-1/2", active ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100")}>
        <RowMenu
          semiRounded
          label={`Actions for ${thread.title}`}
          className="hover:bg-grey-100 aria-[expanded=true]:bg-grey-100"
          items={[
            { id: "pin", label: thread.pinned ? "Unpin" : "Pin", onSelect: () => onPin(thread.id) },
            {
              id: "rename",
              label: "Rename",
              onSelect: () => {
                setRenameDraft(thread.title);
                setRenamingId(thread.id);
              },
            },
            { id: "delete", label: "Delete", danger: true, onSelect: () => onDelete(thread.id) },
          ]}
        />
      </span>
    ) : null;
    return (
      <li key={thread.id} className="group relative">
        {renamingId === thread.id ? (
          <form
            className="flex items-center gap-2 rounded-[var(--radius-sm)] bg-grey-50 p-3"
            onSubmit={(event) => {
              event.preventDefault();
              commitRename(thread);
            }}
          >
            <NavChatMark loading={thread.id === generatingId} />
            <input
              aria-label={`Rename ${thread.title}`}
              ref={(node) => {
                if (node && document.activeElement !== node) {
                  node.focus();
                  node.select();
                }
              }}
              value={renameDraft}
              onChange={(event) => setRenameDraft(event.target.value)}
              onBlur={() => {
                if (renameCancel.current) {
                  renameCancel.current = false;
                  return;
                }
                commitRename(thread);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  renameCancel.current = true;
                  setRenamingId(null);
                }
              }}
              className="h-5 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-purple-600 bg-white px-1.5 text-base leading-5 text-grey-700 outline-none"
            />
          </form>
        ) : (
          <button
            type="button"
            onClick={() => onOpen(thread.id)}
            aria-current={active ? "true" : undefined}
            className={cn(
              "flex w-full items-center gap-2 rounded-[var(--radius-sm)] p-3 text-left group-hover:pr-12 focus-within:pr-12",
              menuTab ? "hover:bg-grey-25" : "hover:bg-grey-50",
              active && "bg-grey-50 pr-12 hover:bg-grey-50",
            )}
          >
            <NavChatMark loading={thread.id === generatingId} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base leading-5 text-grey-700">
                {query ? <Marked text={thread.title} query={chatQuery} /> : thread.title}
              </span>
              <span className="block truncate text-xs leading-4 text-grey-500">
                {query ? <Marked text={chatSnippet(thread, chatQuery)} query={chatQuery} /> : navStamp(thread.updatedAt)}
              </span>
            </span>
          </button>
        )}
        {renamingId === thread.id ? null : menu}
      </li>
    );
  }
  function group(label: string, items: Thread[], open: boolean, onMore: () => void) {
    if (items.length === 0) return null;
    const rows = shown(items, open);
    return (
      <div>
        <p className="flex h-8 items-center px-3 text-xs leading-4 font-bold text-grey-500">{label}</p>
        <ul>{rows.map(row)}</ul>
        {!query && items.length > NAV_CHAT_CAP && !open ? <NavShowMore onClick={onMore} /> : null}
      </div>
    );
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col px-3 pt-5">
      <div className="flex h-10 items-center justify-end">
        {searchable ? (
          <button
            type="button"
            aria-label="Search chats"
            aria-expanded={searchOpen}
            aria-controls={searchOpen ? "chat-search" : undefined}
            onClick={onToggleSearch}
            className={cn(iconButton, searchOpen && "bg-grey-50")}
          >
            <ActionButtonIcon src={searchIcon} className="size-6" />
          </button>
        ) : null}
        {onDismiss ? (
          <button type="button" aria-label="Close chats" onClick={onDismiss} className={cn(iconButton, "desktop:hidden")}>
            {libraryToggle ? <SidebarToggleIcon className="size-6" /> : <ActionButtonIcon src={sidebarToggleGlyph} className="size-6" />}
          </button>
        ) : null}
        {onHide ? (
          <button type="button" aria-label="Hide chats" onClick={onHide} className={cn(iconButton, "hidden desktop:grid")}>
            {libraryToggle ? <SidebarToggleIcon className="size-6" /> : <ActionButtonIcon src={sidebarToggleGlyph} className={menuTab ? "size-6" : dlsToggle ? "size-6" : "size-5"} />}
          </button>
        ) : null}
      </div>
      {searchable && searchOpen ? (
        <div className="pt-3">
          <SearchField
            id="chat-search"
            label="Search chats"
            placeholder="Search chats"
            value={chatQuery}
            onChange={(event) => setChatQuery(event.target.value)}
            onClear={() => setChatQuery("")}
            onKeyDown={(event) => {
              if (event.key === "Escape") onCloseSearch();
            }}
            leading={<img src={searchIcon} alt="" className="size-6" />}
          />
        </div>
      ) : null}
      <div className={cn("flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto", searchOpen ? "mt-4" : "mt-8")}>
        <div className="flex flex-col gap-2">
          {onNew ? (
            <button
              type="button"
              onClick={onNew}
              className={cn(
                "flex w-full items-center gap-2 rounded-[var(--radius-sm)] text-left text-base leading-5 text-grey-700 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
                menuTab ? "h-11 px-3 hover:bg-grey-25" : "p-3 hover:bg-grey-50",
              )}
            >
              {menuTab ? <img src={plus16Icon} alt="" className="size-5 shrink-0" /> : <NavPlusIcon />}
              New Chat
            </button>
          ) : null}
          {projectsHref ? (
            <Link
              to={projectsHref}
              className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] p-3 text-base leading-5 text-grey-700 hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
            >
              <NavFolderIcon />
              Projects
            </Link>
          ) : null}
        </div>
        {query && threads.length === 0 ? (
          <p className="px-3 text-base leading-5 text-grey-500">No chats match this.</p>
        ) : query ? (
          group(`${threads.length} ${threads.length === 1 ? "result" : "results"} found`, threads, true, onRecentMore)
        ) : (
          <>
            {group("Pinned", pinned, pinnedOpen, onPinnedMore)}
            {group("Recent Chats", recent, recentOpen, onRecentMore)}
          </>
        )}
      </div>
    </div>
  );
}

function NavChatMark({ loading }: { loading: boolean }) {
  if (loading) return <img src={thinkingSparkles} alt="" className="size-5 shrink-0" />;
  return (
    <span className="grid size-5 shrink-0 place-items-center" aria-hidden>
      <span className="size-1.5 rounded-full bg-grey-700" />
    </span>
  );
}

function ChatList({
  threads,
  activeId,
  onOpen,
  onDelete,
  onPin,
  onRename,
  searchable = false,
  ask = false,
  onHide,
  onDismiss,
  onShow,
  collapsed = false,
  onNew,
  page = false,
  drawer = false,
  libraryToggle = false,
  dlsToggle = false,
  navHeader = false,
  menuTab = false,
  projectsHref,
  generatingId = null,
  className,
}: {
  threads: Thread[];
  activeId: string | null;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onPin?: (id: string) => void;
  onRename?: (id: string, title: string) => void;
  searchable?: boolean;
  ask?: boolean;
  onHide?: () => void;
  onDismiss?: () => void;
  onShow?: () => void;
  collapsed?: boolean;
  onNew?: () => void;
  page?: boolean;
  drawer?: boolean;
  libraryToggle?: boolean;
  /** Buttons/Icon Semi-Rounded · Tertiary (Mono) · md: 24px, no padding, 20px icon. */
  dlsToggle?: boolean;
  /** Navigation Header, Type=Sidebar. Drops the wordmark. */
  navHeader?: boolean;
  /** v50 list uses the menu tab for New Chat and each chat row. */
  menuTab?: boolean;
  projectsHref?: string;
  /** Thread whose reply is still being written. Shows the loading mark. */
  generatingId?: string | null;
  className?: string;
}) {
  const toggleButton = dlsToggle ? "size-6 text-grey-500 hover:text-grey-900" : "size-10 rounded-[8px] text-grey-500";
  const [chatQuery, setChatQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const renameCancel = useRef(false);
  const query = chatQuery.trim().toLowerCase();
  const ordered = onPin
    ? [...threads].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
    : threads;
  const visible = query
    ? ordered.filter((thread) => thread.title.toLowerCase().includes(query) || thread.messages.some((message) => message.text?.toLowerCase().includes(query)))
    : ordered;
  useEffect(() => {
    if (!searchOpen) return;
    document.getElementById("chat-search")?.focus();
  }, [searchOpen]);
  function closeSearch() {
    setChatQuery("");
    setSearchOpen(false);
  }
  function commitRename(thread: Thread) {
    const next = renameDraft.trim();
    if (next && next !== thread.title) onRename?.(thread.id, next);
    setRenamingId(null);
  }
  return (
    <nav aria-label="Chats" className={cn("shrink-0 flex-col", drawer ? "bg-grey-50" : ask && !page ? "bg-grey-50" : ask ? "bg-white" : "border-r border-grey-100 bg-grey-25", className)}>
      {collapsed && onShow ? (
        <div className={cn("hidden desktop:flex", drawer ? "flex-col items-center gap-4 px-2 pt-5" : "h-[72px] items-center justify-center")}>
          <button
            type="button"
            aria-label="Show chats"
            onClick={onShow}
            className={cn(
              "grid place-items-center hover:bg-grey-50",
              libraryToggle
                ? "size-10 rounded-[8px] text-grey-500 hover:bg-grey-75"
                : !drawer
                  ? "size-8 rounded-[8px] border border-grey-200 bg-white text-grey-900"
                  : "size-10 rounded-[8px] text-grey-900 hover:bg-grey-75",
            )}
          >
            {libraryToggle ? <SidebarToggleIcon className="size-5" /> : <ActionButtonIcon src={sidebarToggleGlyph} className={drawer ? "size-5" : "size-4"} />}
          </button>
          {drawer && onNew ? (
            <button
              type="button"
              aria-label="New chat"
              onClick={onNew}
              className="grid size-10 place-items-center rounded-[8px] text-grey-500 hover:bg-grey-75"
            >
              <ActionButtonIcon src={plus16Icon} className="size-5" />
            </button>
          ) : null}
        </div>
      ) : null}
      <div className={cn(collapsed && "desktop:hidden", "flex min-h-0 flex-1 flex-col")}>
      {drawer && navHeader ? (
        <NavChatRail
          searchable={searchable}
          searchOpen={searchOpen}
          chatQuery={chatQuery}
          setChatQuery={setChatQuery}
          onToggleSearch={() => {
            if (searchOpen) closeSearch();
            else setSearchOpen(true);
          }}
          onCloseSearch={closeSearch}
          onHide={onHide}
          onDismiss={onDismiss}
          onNew={onNew}
          projectsHref={projectsHref}
          threads={visible}
          query={query}
          activeId={activeId}
          generatingId={generatingId}
          onOpen={onOpen}
          onDelete={onDelete}
          onPin={onPin}
          onRename={onRename}
          renamingId={renamingId}
          renameDraft={renameDraft}
          setRenameDraft={setRenameDraft}
          setRenamingId={setRenamingId}
          commitRename={commitRename}
          renameCancel={renameCancel}
          pinnedOpen={pinnedOpen}
          recentOpen={recentOpen}
          onPinnedMore={() => setPinnedOpen(true)}
          onRecentMore={() => setRecentOpen(true)}
          libraryToggle={libraryToggle}
          dlsToggle={dlsToggle}
          menuTab={menuTab}
        />
      ) : null}
      {drawer && !navHeader ? (
        <>
          <div className="flex items-center px-3 pt-5">
            <TempoLogo className="mr-auto shrink-0" />
            {searchable ? (
              <button
                type="button"
                aria-label="Search chats"
                aria-expanded={searchOpen}
                aria-controls={searchOpen ? "chat-search" : undefined}
                onClick={() => {
                  if (searchOpen) closeSearch();
                  else setSearchOpen(true);
                }}
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-[8px] p-2 hover:bg-grey-75 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
                  searchOpen && "bg-grey-75",
                )}
              >
                <img src={searchIcon} alt="" className="size-6" />
              </button>
            ) : null}
            {onDismiss ? (
              <button
                type="button"
                aria-label="Close chats"
                onClick={onDismiss}
                className={cn("grid place-items-center desktop:hidden", toggleButton, !dlsToggle && "hover:bg-grey-50")}
              >
                {libraryToggle ? <SidebarToggleIcon className="size-5" /> : <ActionButtonIcon src={sidebarToggleGlyph} className="size-5" />}
              </button>
            ) : null}
            {onHide ? (
              <button
                type="button"
                aria-label="Hide chats"
                onClick={onHide}
                className={cn("hidden place-items-center desktop:grid", toggleButton, !dlsToggle && "hover:bg-grey-75")}
              >
                {libraryToggle ? <SidebarToggleIcon className="size-5" /> : <ActionButtonIcon src={sidebarToggleGlyph} className="size-5" />}
              </button>
            ) : null}
          </div>
          {searchable && searchOpen ? (
            <div className="px-3 pt-3">
              <SearchField
                id="chat-search"
                label="Search chats"
                placeholder="Search chats"
                value={chatQuery}
                onChange={(event) => setChatQuery(event.target.value)}
                onClear={() => setChatQuery("")}
                onKeyDown={(event) => {
                  if (event.key === "Escape") closeSearch();
                }}
                leading={<img src={searchIcon} alt="" className="size-6" />}
              />
            </div>
          ) : null}
          {onNew ? (
            <button
              type="button"
              onClick={onNew}
              className={cn(
                "mx-4 flex h-9 items-center gap-2 rounded-[8px] px-3 text-left text-sm leading-5 font-bold text-grey-900 hover:bg-grey-75 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
                searchOpen ? "mt-4" : "mt-8",
              )}
            >
              <ActionButtonIcon src={plus16Icon} className="size-5 shrink-0 text-grey-500" />
              New chat
            </button>
          ) : null}
          {threads.length === 0 ? null : visible.length === 0 ? (
            <p className="px-4 pt-4 text-sm leading-5 text-grey-500">No chats match this.</p>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-3">
              {(query ? [{ label: `${visible.length} ${visible.length === 1 ? "result" : "results"} found`, threads: visible }] : [
                ...(onPin && visible.some((thread) => thread.pinned) ? [{ label: "Pinned", threads: visible.filter((thread) => thread.pinned) }] : []),
                { label: "Chats", threads: onPin ? visible.filter((thread) => !thread.pinned) : visible },
              ]).filter((group) => group.threads.length > 0).map((group, index) => (
              <div key={group.label}>
              <p className={cn("px-4 text-xs leading-4 text-grey-500", searchOpen && index === 0 ? "pt-1" : "pt-4")}>{group.label}</p>
              <ul className={cn("mt-1 flex flex-col", onPin && "gap-1 px-3")}>
              {group.threads.map((thread) => (
                <li key={thread.id} className="group relative">
                  {renamingId === thread.id ? (
                    <form
                      className={cn("flex h-[60px] w-full flex-col justify-center gap-0.5 rounded-[8px] pr-9", onPin ? "px-3" : "px-4")}
                      onSubmit={(event) => {
                        event.preventDefault();
                        commitRename(thread);
                      }}
                    >
                      <input
                        id={`rename-${thread.id}`}
                        aria-label={`Rename ${thread.title}`}
                        ref={(node) => {
                          if (node && document.activeElement !== node) {
                            node.focus();
                            node.select();
                          }
                        }}
                        value={renameDraft}
                        onChange={(event) => setRenameDraft(event.target.value)}
                        onBlur={() => {
                          if (renameCancel.current) {
                            renameCancel.current = false;
                            return;
                          }
                          commitRename(thread);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            renameCancel.current = true;
                            setRenamingId(null);
                          }
                        }}
                        className="h-6 w-full min-w-0 rounded-[6px] border border-purple-600 bg-white px-1.5 text-sm leading-[18px] text-black outline-none"
                      />
                      <span className="truncate text-xs leading-4 text-grey-500">{drawerStamp(thread.updatedAt)}</span>
                    </form>
                  ) : (
                  <button
                    type="button"
                    onClick={() => onOpen(thread.id)}
                    aria-current={thread.id === activeId ? "true" : undefined}
                    className={cn(
                      "flex h-[60px] w-full flex-col justify-center gap-0.5 rounded-[8px] text-left",
                      onPin ? "pl-3 pr-8 desktop:pr-3 desktop:group-hover:pr-8 desktop:group-focus-within:pr-8" : "px-4 pr-9",
                      onPin
                        ? thread.id === activeId ? "bg-purple-100" : "hover:bg-purple-100"
                        : thread.id === activeId ? "bg-grey-75" : "hover:bg-grey-75",
                    )}
                  >
                    <span className={cn("truncate text-sm leading-[18px]", onPin ? (thread.id === activeId ? "text-black" : "text-grey-700") : "text-grey-900")}>
                      {query ? <Marked text={thread.title} query={chatQuery} /> : thread.title}
                    </span>
                    <span className="truncate text-xs leading-4 text-grey-500">
                      {query ? <Marked text={chatSnippet(thread, chatQuery)} query={chatQuery} /> : drawerStamp(thread.updatedAt)}
                    </span>
                  </button>
                  )}
                  {renamingId === thread.id ? null : onPin && onRename ? (
                    <span className="absolute top-1/2 right-1.5 -translate-y-1/2 opacity-100 desktop:opacity-0 desktop:group-hover:opacity-100 desktop:focus-within:opacity-100">
                      <RowMenu
                        label={`Actions for ${thread.title}`}
                        items={[
                          { id: "pin", label: thread.pinned ? "Unpin" : "Pin", onSelect: () => onPin(thread.id) },
                          {
                            id: "rename",
                            label: "Rename",
                            onSelect: () => {
                              setRenameDraft(thread.title);
                              setRenamingId(thread.id);
                            },
                          },
                          { id: "delete", label: "Delete", danger: true, onSelect: () => onDelete(thread.id) },
                        ]}
                      />
                    </span>
                  ) : (
                  <button
                    type="button"
                    aria-label={`Delete ${thread.title}`}
                    onClick={() => onDelete(thread.id)}
                    className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 place-items-center rounded-[6px] text-grey-500 opacity-0 group-hover:opacity-100 hover:bg-grey-100 hover:text-grey-900 focus-visible:opacity-100"
                  >
                    <ActionButtonIcon src={deleteBinIcon} />
                  </button>
                  )}
                </li>
              ))}
              </ul>
              </div>
              ))}
            </div>
          )}
        </>
      ) : null}
      {drawer ? null : page && onDismiss ? (
        <div className="desktop:hidden">
          <div className="flex justify-center pt-2" aria-hidden>
            <span className="h-1 w-9 rounded-full bg-grey-200" />
          </div>
          <div className="flex items-center gap-2 px-5 pt-2 pb-3">
            <h2 className="min-w-0 flex-1 truncate text-lg leading-[22px] font-bold text-black">Chat history</h2>
            <button
              type="button"
              aria-label="Close chat history"
              onClick={onDismiss}
              className="grid size-9 shrink-0 place-items-center rounded-full text-grey-900 hover:bg-grey-50"
            >
              <ActionButtonIcon src={closeGlyph} className="size-5" />
            </button>
          </div>
          {onNew ? (
            <button
              type="button"
              onClick={onNew}
              className="mx-3 mb-2 flex h-11 w-[calc(100%-1.5rem)] items-center justify-center gap-2 rounded-[8px] border border-grey-200 text-sm leading-[18px] font-bold text-grey-900 hover:bg-grey-50"
            >
              <ActionButtonIcon src={plus16Icon} className="shrink-0" />
              Start new chat
            </button>
          ) : null}
        </div>
      ) : null}
      {drawer ? null : <>
      <div className={cn("flex items-center justify-between gap-2 px-4", page && "hidden desktop:flex", onHide ? "h-[72px]" : "pt-4 pb-2")}>
        <p className="text-xs leading-4 font-bold text-grey-500">Chats</p>
        {onDismiss ? (
          <button
            type="button"
            aria-label="Close chats"
            onClick={onDismiss}
            className="grid size-8 shrink-0 place-items-center rounded-[8px] border border-grey-200 bg-white text-grey-900 hover:bg-grey-50 desktop:hidden"
          >
            <ActionButtonIcon src={sidebarToggleGlyph} />
          </button>
        ) : null}
        {onHide ? (
          <button
            type="button"
            aria-label="Hide chats"
            onClick={onHide}
            className="hidden size-8 shrink-0 place-items-center rounded-[8px] border border-grey-200 bg-white text-grey-900 hover:bg-grey-50 desktop:grid"
          >
            <ActionButtonIcon src={sidebarToggleGlyph} />
          </button>
        ) : null}
      </div>
      {onNew ? (
        <button
          type="button"
          onClick={onNew}
          className={cn(
            "mx-2 mb-2 h-9 items-center gap-2 rounded-[8px] px-2 text-left text-sm leading-[18px] font-bold text-grey-900 hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
            page ? "hidden desktop:flex desktop:hover:bg-white" : "flex",
          )}
        >
          <ActionButtonIcon src={plus16Icon} className="shrink-0" />
          New chat
        </button>
      ) : null}
      {threads.length === 0 ? (
        <p className="px-4 py-2 text-sm leading-[18px] text-grey-500">Your chats will show here.</p>
      ) : (
        <ul className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 pb-3">
          {threads.map((thread) => {
            return (
              <li key={thread.id} className="group relative">
                <button
                  type="button"
                  onClick={() => onOpen(thread.id)}
                  aria-current={thread.id === activeId ? "true" : undefined}
                  className={cn(
                    "flex w-full flex-col gap-0.5 rounded-[8px] py-2 pr-9 pl-3 text-left",
                    thread.id === activeId ? "bg-purple-50" : page ? "hover:bg-grey-50 desktop:hover:bg-white" : "hover:bg-white",
                  )}
                >
                  <span className={cn("truncate text-sm leading-[18px]", thread.id === activeId ? "font-bold text-purple-700" : "text-grey-900")}>
                    {thread.title}
                  </span>
                  <span className="truncate text-xs leading-4 text-grey-500">
                    {scopeLine(thread, ask)} · {threadTime(thread.updatedAt)}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${thread.title}`}
                  onClick={() => onDelete(thread.id)}
                  className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 place-items-center rounded-[6px] text-grey-500 opacity-0 group-hover:opacity-100 hover:bg-grey-100 hover:text-grey-900 focus-visible:opacity-100"
                >
                  <ActionButtonIcon src={deleteBinIcon} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      </>}
      </div>
    </nav>
  );
}

function AccuracyList({ sources, onOpen }: { sources: Source[]; onOpen?: (source: Source) => void }) {
  if (sources.length === 0) {
    return (
      <EmptySpot
        image={searchIllustration}
        title="No sources on this reply"
        line="This answer did not cite a document or clause."
      />
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {sources.map((source, index) => (
        <article key={`${source.id}-${index}`} className="flex flex-col gap-2 rounded-[8px] border border-grey-100 p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-bold">#{index + 1} {source.name}</p>
              <p className="text-[11px] text-grey-500">{source.version} · {source.clause}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {onOpen ? (
                <button type="button" onClick={() => onOpen(source)} className="text-sm font-bold text-purple-600">View</button>
              ) : null}
            </div>
          </div>
          <p className="border-l-2 border-purple-300 bg-grey-25 px-2.5 py-1.5 text-xs text-grey-700">{source.passage}</p>
        </article>
      ))}
    </div>
  );
}

function EmptySpot({ image, title, line, compact }: { image: string; title: string; line: string; compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <img src={image} alt="" width={120} height={120} className="size-[120px]" />
        <div className="flex flex-col items-center gap-1">
          <p className="text-xl leading-7 font-bold text-black">{title}</p>
          <p className="max-w-[480px] text-sm leading-5 text-grey-500">{line}</p>
        </div>
      </div>
    );
  }
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 text-center", compact ? "" : "h-full py-10")}>
      <img src={image} alt="" width={120} height={120} className="size-[120px]" />
      <p className="text-lg leading-[22px] font-bold text-black">{title}</p>
      <p className="max-w-[320px] text-sm leading-[18px] text-grey-500">{line}</p>
    </div>
  );
}

function SearchInspector({
  query,
  hits,
  searching,
  onQuery,
  onAsk,
  canAsk,
  askAgent = true,
  onHide,
  embedded = false,
  sheet = false,
  libraryToggle = false,
  citedIds,
  onOpenDoc,
  hideScore = false,
  cited = [],
  className,
}: {
  query: string;
  hits: { doc: DocItem; score: number }[];
  searching: boolean;
  onQuery: (value: string) => void;
  onAsk: () => void;
  canAsk: boolean;
  askAgent?: boolean;
  onHide?: () => void;
  embedded?: boolean;
  sheet?: boolean;
  libraryToggle?: boolean;
  citedIds?: string[];
  onOpenDoc?: (id: string) => void;
  hideScore?: boolean;
  cited?: Source[];
  className?: string;
}) {
  return (
    <section
      aria-label="Document Search Accuracy Inspector"
      className={cn(
        "flex-col overflow-hidden",
        embedded
          ? sheet
            ? "fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-4.5rem)] min-h-[70dvh] flex-col rounded-t-[var(--radius-2xl)] bg-white shadow-[var(--shadow-light-bg)] desktop:hidden"
            : "hidden desktop:m-2 desktop:flex desktop:h-auto desktop:min-h-0 desktop:w-[380px] desktop:shrink-0 desktop:flex-col desktop:rounded-[12px] desktop:border desktop:border-grey-100 desktop:bg-white desktop:shadow-[0_1px_2px_0_#1212120d]"
          : "flex min-h-[640px] flex-col rounded-[12px] border border-grey-100 bg-white shadow-[0_1px_2px_0_#1212120d] xl:col-span-5",
        className,
      )}
    >
      <header className={cn("flex flex-col gap-3 px-6 py-6", !embedded && "border-b border-grey-100")}>
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-purple-50 text-purple-600">
            <ActionButtonIcon src={fileOutlineIcon} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-base font-bold">Document Search Accuracy</h2>
              {hits.length > 0 ? <span className="rounded-full bg-grey-100 px-2 py-0.5 text-xs font-bold">{hits.length}</span> : null}
            </div>
            <p className="truncate text-xs text-grey-500">{query.trim() || "Which documents come back?"}</p>
          </div>
          {askAgent && query.trim() ? (
            <button type="button" onClick={onAsk} disabled={!canAsk} className="h-8 shrink-0 rounded-[8px] border border-purple-200 px-3 text-sm font-bold text-purple-700 disabled:text-grey-400">
              Ask Agent
            </button>
          ) : null}
          {onHide && libraryToggle && !sheet ? (
            <IconFullRoundedButton aria-label="Hide Document Search Accuracy" title="Hide" onClick={onHide}>
              <SidebarToggleIcon className="size-5" />
            </IconFullRoundedButton>
          ) : onHide ? (
            <button
              type="button"
              aria-label={sheet && libraryToggle ? "Close" : "Hide Document Search Accuracy"}
              title={sheet && libraryToggle ? "Close" : "Hide"}
              onClick={onHide}
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-[8px] hover:bg-grey-50",
                libraryToggle ? "text-grey-500" : "text-grey-900",
                embedded && "border border-grey-200 bg-white",
              )}
            >
              {sheet && libraryToggle ? (
                <img src={closeIcon} alt="" className="size-4" />
              ) : libraryToggle ? (
                <SidebarToggleIcon flip className="size-4" />
              ) : (
                <ActionButtonIcon src={sidebarToggleGlyph} className="-scale-x-100" />
              )}
            </button>
          ) : null}
        </div>
        <SearchField
          id="document-search-accuracy"
          label="Search the documents"
          showLabel
          placeholder="Search the documents"
          value={query}
          leading={<SearchIcon />}
          onChange={(event) => onQuery(event.target.value)}
          onClear={() => onQuery("")}
        />
      </header>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {!query.trim() ? (
          <EmptySpot
            image={searchIllustration}
            title="No search yet"
            line={hideScore ? "Ask in the chat to see the sources behind the reply." : "Ask in the chat or search above to see ranked documents, scores, and passages."}
          />
        ) : searching && !hideScore ? (
          <p className="py-12 text-center text-sm text-grey-400">Searching documents by meaning…</p>
        ) : hideScore ? (
          <AccuracyList sources={cited} onOpen={onOpenDoc ? (source) => onOpenDoc(source.id) : undefined} />
        ) : hits.length === 0 ? (
          <EmptySpot
            image={searchIllustration}
            title="No matching documents"
            line={`Nothing in the Document Library matches “${query.trim()}”.`}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {hits.map(({ doc, score }, index) => (
              <article key={doc.id} className="flex flex-col gap-2 rounded-[8px] border border-grey-100 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold">#{index + 1} {doc.name}</p>
                    <p className="text-[11px] text-grey-500">{doc.version} · {doc.type} · {doc.owner}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {citedIds?.includes(doc.id) ? (
                      <span className="rounded-[4px] bg-purple-100 px-1.5 py-0.5 text-[11px] font-bold text-purple-700">Used in the answer</span>
                    ) : null}
                    {hideScore ? null : <span className="rounded-[4px] border border-grey-200 px-1.5 py-0.5 text-[11px]">Score: {score.toFixed(3)}</span>}
                    {onOpenDoc ? (
                      <button type="button" onClick={() => onOpenDoc(doc.id)} className="text-sm font-bold text-purple-600">View</button>
                    ) : (
                      <Link to={`/documents/${doc.id}`} className="text-sm font-bold text-purple-600">View</Link>
                    )}
                  </div>
                </div>
                <p className="border-l-2 border-purple-300 bg-grey-25 px-2.5 py-1.5 text-xs text-grey-700">{doc.changelog}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6 shrink-0" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
