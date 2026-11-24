import { Fragment, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, ArrowUp, Check, Copy, Download, FileSearch, FileText, Flag, History, MessageSquare, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Pencil, Plus, RefreshCw, Square, SquarePen, Trash2, X } from "lucide-react";
import { FilterChip } from "@/components/dls/Chip";
import { DlsTooltip } from "@/components/dls/Tooltip";
import { SearchField } from "@/components/dls/SearchField";
import { SearchSelect } from "@/components/dls/SearchSelect";
import { useApp } from "@/lib/app-state";
import { DOCUMENTS, type DocItem, type Unit } from "@/lib/tenancy-data";
import { cn } from "@/lib/utils";
import { isV43Path, isV44Path, isV45Path, isV46Path, isV47Path } from "@/lib/process-v31-preview";
import { answerAsk, clarifyStep, debugMarkdown, ESCALATE, NEXT_PROMPTS, replyPlain, REPORT_REASONS, shortDocument, stripCites, type AskBlock, type AskClarify, type AskLayout, type AskReply, type AskReport } from "@/lib/ask-next";
import { JourneyDialog } from "@/components/dls/SheetFrame";
import { Banner } from "@/components/dls/Banner";
import { V41_OFFICER_UNITS, v41UnitLabel } from "@/lib/v41-officer-units";
import chatIllustration from "@/assets/figma/illustration-chat.svg";
import searchIllustration from "@/assets/figma/illustration-search.svg";
import sourcesIllustration from "@/assets/figma/illustration-sources.svg";
import towerIcon from "@/assets/figma/icon-control-tower.svg";
import sparkleIcon from "@/assets/figma/icon-ai-sparkle.svg";
function SidebarToggleIcon({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden className={cn("size-5 shrink-0", flip && "-scale-x-100", className)}>
      <path transform="translate(1.67 1.67) scale(0.833)" d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM8 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H8V18ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H6V2H3Z" />
    </svg>
  );
}
import closeIcon from "@/assets/figma/close.svg";
import { ActionButton, ActionButtonIcon, IconFullRoundedButton } from "@/components/dls/ActionButton";
import editIcon from "@/assets/figma/edit.svg";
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

type AskCut = "v44" | "v45" | "v46" | "v47";

function threadKeys(cut: AskCut) {
  if (cut === "v47") return { threads: V47_THREADS_KEY, list: V47_LIST_KEY, inspector: V47_INSPECTOR_KEY };
  if (cut === "v46") return { threads: V46_THREADS_KEY, list: V46_LIST_KEY, inspector: V46_INSPECTOR_KEY };
  if (cut === "v45") return { threads: V45_THREADS_KEY, list: V45_LIST_KEY, inspector: V45_INSPECTOR_KEY };
  return { threads: V44_THREADS_KEY, list: V44_LIST_KEY, inspector: V44_INSPECTOR_KEY };
}

function nextCut(cut: AskCut) {
  return cut === "v46" || cut === "v47";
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
  const question = cut === "v46" || cut === "v47"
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

export const ASK_DLS_STATES_ID = "ask-dls-states";

/** One thread that pins every Chat DLS state for stakeholder walkthroughs. */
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
    { id: "dls-u-edit", role: "user", text: "What hoarding do I need at T3?", at: tAt, userState: "edit", demoLabel: "User · Edit" },
    {
      id: "dls-u-edited",
      role: "user",
      text: "Who should I contact for QSM at T3?",
      at: tAt,
      userState: "hover-edited",
      editedLabel: "Edited 2 mins ago",
      demoLabel: "User · Hover · Edited",
    },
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
  const messages = monthsVisit(text, at, undefined, cut, id === "ask-conflict");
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
  if (cut === "v45" || cut === "v46" || cut === "v47") {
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
  userState?: "default" | "hover" | "error" | "edit" | "hover-edited";
  editedLabel?: string;
  demoLabel?: string;
};

function UserMessageBubble({
  message,
  onRetry,
  onSave,
}: {
  message: Message;
  onRetry: () => void;
  onSave: (text: string) => void;
}) {
  const state = message.userState ?? "default";
  const pinned = state === "hover" || state === "hover-edited" || state === "edit" || state === "error";
  const [hover, setHover] = useState(state === "hover" || state === "hover-edited");
  const [editing, setEditing] = useState(state === "edit");
  const [editDraft, setEditDraft] = useState(message.text);
  const editField = useRef<HTMLTextAreaElement>(null);
  const showActions = !editing && state !== "error" && (pinned ? state === "hover" || state === "hover-edited" : hover);

  useEffect(() => {
    setEditing(state === "edit");
    setEditDraft(message.text);
    if (state === "hover" || state === "hover-edited") setHover(true);
  }, [state, message.text]);

  useEffect(() => {
    const field = editField.current;
    if (!editing || !field) return;
    field.style.height = "0px";
    field.style.height = `${Math.max(field.scrollHeight, 38)}px`;
  }, [editing, editDraft]);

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
        if (!pinned && !editing) setHover(true);
      }}
    >
      {message.demoLabel ? (
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-grey-400">{message.demoLabel}</p>
      ) : null}
      <div className="flex min-w-0 flex-col gap-2 rounded-[var(--radius-md)] bg-purple-100 p-4">
          {editing ? (
            <>
              <textarea
                ref={editField}
                rows={1}
                aria-label="Edit message"
                className="box-border w-full min-h-[38px] resize-none overflow-hidden rounded-[var(--radius-md)] border border-grey-200 bg-white px-3 py-[9px] text-base leading-5 text-black outline-none"
                value={editDraft}
                onChange={(event) => setEditDraft(event.target.value)}
              />
              <div className="flex justify-end gap-3">
                <ActionButton
                  variant="tertiary"
                  size="sm"
                  onClick={() => {
                    setEditDraft(message.text);
                    if (state !== "edit") setEditing(false);
                  }}
                >
                  Cancel
                </ActionButton>
                <ActionButton
                  variant="tertiary"
                  size="sm"
                  onClick={() => {
                    onSave(editDraft.trim() || message.text);
                    if (state !== "edit") setEditing(false);
                  }}
                >
                  Save
                </ActionButton>
              </div>
            </>
          ) : (
            <p className="text-base leading-5 text-black">{message.text}</p>
          )}
          {!editing && messageTime(message.at) ? <p className="text-right text-xs leading-4 text-grey-500">{messageTime(message.at)}</p> : null}
      </div>
      {showActions ? (
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Retry" className="grid size-4 place-items-center text-grey-700" onClick={onRetry}>
            <RefreshCw className="size-4" aria-hidden />
          </button>
          <button type="button" aria-label="Edit" className="grid size-4 place-items-center text-grey-700" onClick={() => setEditing(true)}>
            <Pencil className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Copy"
            className="grid size-4 place-items-center text-grey-700"
            onClick={() => void navigator.clipboard.writeText(message.text)}
          >
            <Copy className="size-4" aria-hidden />
          </button>
          {state === "hover-edited" && message.editedLabel ? (
            <p className="text-xs leading-4 text-grey-500">{message.editedLabel}</p>
          ) : null}
        </div>
      ) : null}
      {state === "error" ? (
        <p className="flex items-center gap-1 text-sm leading-4 text-red-600">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          Error sending message. Try again
          <button type="button" aria-label="Retry" className="grid size-4 place-items-center text-red-600" onClick={onRetry}>
            <RefreshCw className="size-4" aria-hidden />
          </button>
        </p>
      ) : null}
    </div>
  );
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

export function ChatV42Page() {
  const { role } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const askNext = isV46Path(location.pathname) || isV47Path(location.pathname);
  const ask = isV43Path(location.pathname) || isV44Path(location.pathname) || isV45Path(location.pathname) || askNext;
  const drawer = isV44Path(location.pathname) || isV45Path(location.pathname) || askNext;
  const pageHeader = isV45Path(location.pathname) || isV46Path(location.pathname);
  const chat45 = drawer;
  const listStorageKey = isV47Path(location.pathname) ? V47_LIST_KEY : isV46Path(location.pathname) ? V46_LIST_KEY : isV45Path(location.pathname) ? V45_LIST_KEY : drawer ? V44_LIST_KEY : V43_LIST_KEY;
  const inspectorStorageKey = isV47Path(location.pathname) ? V47_INSPECTOR_KEY : isV46Path(location.pathname) ? V46_INSPECTOR_KEY : isV45Path(location.pathname) ? V45_INSPECTOR_KEY : drawer ? V44_INSPECTOR_KEY : V43_INSPECTOR_KEY;
  const [inspectorHidden, setInspectorHidden] = useState(() => ask && localStorage.getItem(inspectorStorageKey) === "hidden");
  const isOfficer = role === "officer";
  const showInspector = isOfficer && !inspectorHidden;
  const [citedSources, setCitedSources] = useState<Source[] | null>(null);
  const [sourcePane, setSourcePane] = useState<"sources" | "accuracy">("sources");
  const sourcesOpen = Boolean(pageHeader && citedSources);
  const [listHidden, setListHidden] = useState(() => ask && localStorage.getItem(listStorageKey) === "hidden");
  const railOutside = chat45 && listHidden;
  const inspectorColumn = showInspector && !pageHeader;
  const rightRailOutside = chat45 && isOfficer && !inspectorColumn && !sourcesOpen;
  const v45Tracks = railOutside
    ? rightRailOutside
      ? "desktop:grid-cols-[56px_repeat(12,minmax(0,1fr))_56px]"
      : "desktop:grid-cols-[56px_repeat(12,minmax(0,1fr))]"
    : rightRailOutside
      ? "desktop:grid-cols-[repeat(12,minmax(0,1fr))_56px]"
      : "desktop:grid-cols-12";
  const v45PaneSpan = railOutside
    ? rightRailOutside ? "desktop:col-span-13" : "desktop:col-span-12"
    : rightRailOutside ? "desktop:col-span-11" : "desktop:col-span-10";
  const v45ChatSpan = inspectorColumn || sourcesOpen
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
  const storeKey = isV47Path(location.pathname) ? V47_THREADS_KEY : isV46Path(location.pathname) ? V46_THREADS_KEY : isV45Path(location.pathname) ? V45_THREADS_KEY : drawer ? V44_THREADS_KEY : ask ? V43_THREADS_KEY : V42_THREADS_KEY;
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
  const busy = thinking || streamingId !== null;
  const active = threads.find((thread) => thread.id === activeId);
  const messages = active?.messages ?? [];
  const generating = Boolean(askNext && (thinking || messages.some((message) => message.kind === "loading")));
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

  function deleteThread(id: string) {
    setThreads((current) => current.filter((thread) => thread.id !== id));
    if (id === activeId) {
      setActiveId(null);
      setSearchQuery("");
    }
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

  const [report, setReport] = useState<{ question: string; reply: ReportedReply; flagged: string[] } | null>(null);

  function openReport(index: number, flagged: string[] = []) {
    const message = messages[index];
    if (!message) return;
    const question = messages.slice(0, index).reverse().find((item) => item.role === "user")?.text ?? "";
    setReport({
      question,
      reply: {
        text: officerNote(message) ? `${visibleReply(message)}\n\nOfficer note: ${message.text}` : visibleReply(message),
        kind: message.kind ?? "answer",
        sources: message.sources,
        contextLabel: message.contextLabel,
        contextTitle: message.contextTitle,
        blocks: message.blocks,
        layout: message.layout,
      },
      flagged,
    });
  }

  function reportLatest(sourceId: string) {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      if (messages[index].role === "assistant" && messages[index].kind !== "clarify") {
        openReport(index, [sourceId]);
        return;
      }
    }
  }

  function downloadDebug(question: string, reply: ReportedReply, filed?: AskReport) {
    const file = new Blob([debugMarkdown(question, reply, filed)], { type: "text/markdown" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ask-tempo-debug.md";
    link.click();
    URL.revokeObjectURL(url);
  }

  function pushExchange(threadId: string, userMessage: Message, answer: Omit<Message, "id" | "role" | "at">) {
    const answerId = crypto.randomUUID();
    const finish = () => {
      const repliedAt = new Date().toISOString();
      setThreads((current) =>
        current.map((thread) =>
          thread.id === threadId
            ? {
                ...thread,
                messages: [...thread.messages, { id: answerId, role: "assistant" as const, ...answer, at: repliedAt }],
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
    setThinking(true);
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
    thinkingTimer.current = window.setTimeout(() => {
      setStreamingId(answerId);
      finish();
      setThinking(false);
      thinkingTimer.current = null;
    }, 900);
  }

  function pickClarify(message: Message, choice: string) {
    if (!active || !message.clarify) return;
    const step = message.clarify;
    const nextContext = choice === "Skip" ? spokenContext : [spokenContext, choice].filter(Boolean).join(" · ");
    setSpokenContext(nextContext);
    const now = new Date().toISOString();
    const userMessage: Message = { id: crypto.randomUUID(), role: "user", text: choice, at: now };
    setThreads((current) =>
      current.map((thread) =>
        thread.id === active.id ? { ...thread, messages: [...thread.messages, userMessage], updatedAt: now } : thread,
      ),
    );
    const question = step.question ?? choice;
    const skipped = choice === "Skip" ? [...(step.skipped ?? []), step.field ?? clarifyStep(step.index).field] : step.skipped ?? [];
    const follow: Omit<Message, "id" | "role" | "at"> = step.index + 1 < step.total
      ? { kind: "clarify", text: "Thanks! Just one more detail, and we’ll have your answer.", clarify: { ...clarifyStep(step.index + 1), question, skipped } }
      : answerAsk(question, isOfficer, nextContext || undefined, skipped);
    pushExchange(active.id, userMessage, follow);
  }

  function visibleReply(message: Message) {
    if (askNext && (message.kind === "conflict" || message.kind === "notfound")) {
      return ESCALATE;
    }
    return replyText(message, isOfficer, pageHeader);
  }

  /** One source opens its preview. Several open the Sources panel with just those, or the first preview where there is no panel. */
  function citeFor(message: Message) {
    return (indices: number[]) => {
      const list = indices.flatMap((index) => (message.sources?.[index] ? [message.sources[index]] : []));
      if (list.length === 0) return null;
      return <SourcePill sources={list} onOpen={() => (list.length > 1 && pageHeader ? showSources(list) : openPreview(list[0].id, list[0]))} />;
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
      if (pending?.kind === "clarify") {
        pickClarify(pending, query);
        setDraft("");
        return;
      }
    }
    setSearchQuery(query);
    const raw = askNext ? answerAsk(query, isOfficer, spokenContext || undefined) : replyFor(query, chat45, pageHeader ? answerScope(context) : undefined);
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
      setThreads((current) =>
        current.map((thread) =>
          thread.id === threadId
            ? {
                ...thread,
                messages: [...thread.messages, { id: answerId, role: "assistant" as const, ...answer, at: repliedAt }],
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
    setThinking(true);
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
    thinkingTimer.current = window.setTimeout(() => {
      setStreamingId(answerId);
      finish();
      setThinking(false);
      thinkingTimer.current = null;
    }, 1400);
  }

  function stopGenerating() {
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
    thinkingTimer.current = null;
    setThinking(false);
    setStreamingId(null);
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
  useEffect(() => {
    if (!openId) return;
    if (openId === ASK_MONTHS_ID) pinMonthsTop.current = true;
    if (thinkingTimer.current) window.clearTimeout(thinkingTimer.current);
    setThinking(false);
    setStreamingId(null);
    setThreads(loadThreads(storeKey));
    setActiveId(openId);
    setDraft(openId === ASK_DLS_STATES_ID ? "What must a Letter of Indemnity say about the work location?" : "");
    setSearchQuery("");
    setCited(null);
    setListHidden(false);
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [openId, storeKey, location.pathname, location.search, navigate]);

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
            onDelete={deleteThread}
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
            className={cn(
              showList
                ? drawer
                  ? "fixed inset-y-0 left-0 z-50 flex w-[min(320px,86vw)] flex-col bg-white shadow-[0px_6px_20px_rgba(18,18,18,0.08)]"
                  : ask
                    ? "fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-4.5rem)] min-h-[50dvh] flex-col overflow-hidden rounded-t-[12px] border border-grey-100 bg-white shadow-[0px_6px_20px_rgba(18,18,18,0.08)]"
                    : "fixed inset-x-0 top-14 bottom-0 z-50 flex flex-col bg-white"
                : "hidden",
              "desktop:static desktop:inset-auto desktop:z-auto desktop:flex desktop:h-auto desktop:max-h-none desktop:min-h-0 desktop:w-auto desktop:overflow-visible desktop:rounded-none desktop:shadow-none",
              chat45 ? "desktop:h-full desktop:border-y-0 desktop:border-r desktop:border-l-0 desktop:border-grey-200 desktop:bg-white" : "desktop:border-0 desktop:bg-grey-50",
              listHidden ? (drawer ? "desktop:col-span-1 desktop:w-full" : "desktop:w-20") : drawer ? "desktop:col-span-2 desktop:w-auto desktop:min-w-0" : "desktop:w-[232px]",
            )}
          />
          {ask && showList ? (
            <button
              type="button"
              aria-label="Close chats"
              tabIndex={-1}
              className="fixed inset-0 z-40 bg-[rgba(18,18,18,0.4)] desktop:hidden"
              onClick={() => setShowList(false)}
            />
          ) : null}
          <div className={cn(
            "flex min-h-0 min-w-0 flex-1 flex-col",
            drawer ? "desktop:grid desktop:grid-cols-subgrid" : "desktop:flex-row",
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
          <header className={cn("flex items-center gap-3 px-4 py-4 desktop:px-5", !ask && "border-b border-grey-100", centeredEmpty && "desktop:hidden")}>
            {chat45 ? (
              <IconFullRoundedButton
                aria-label="Chats"
                title="Chats"
                aria-expanded={showList}
                onClick={() => setShowList(true)}
                className="desktop:hidden"
              >
                <SidebarToggleIcon className="size-5" />
              </IconFullRoundedButton>
            ) : null}
            <span className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-purple-50 text-purple-600", chat45 && "hidden desktop:grid", centeredEmpty && "desktop:hidden")}>
              {ask ? <MessageChatIcon className={askNext ? "size-5" : "size-4"} /> : <MessageSquare className="size-4" aria-hidden />}
            </span>
            <div className={cn("min-w-0 flex-1", centeredEmpty && "invisible")} aria-hidden={centeredEmpty || undefined}>
              <h2 className="truncate text-base font-bold">{active?.title ?? (ask ? "New chat" : "AI Assistant")}</h2>
              <p className="truncate text-xs text-grey-500">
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
            {chat45 ? (
              messages.length > 0 || (isOfficer && !askNext) ? (
              <div className="flex shrink-0 items-center gap-1 desktop:hidden">
                {messages.length > 0 ? (
                  <IconFullRoundedButton aria-label="New chat" title="New chat" onClick={() => openThread(null)}>
                    <Plus className="size-5" aria-hidden />
                  </IconFullRoundedButton>
                ) : null}
                {isOfficer && !askNext ? (
                  <RowMenu
                    iconFullRounded
                    label="More chat actions"
                    items={[{ id: "search-accuracy", label: "Document Search Accuracy", onSelect: pageHeader ? () => openAccuracy() : () => setMobileSearchOpen(true) }]}
                  />
                ) : null}
              </div>
              ) : null
            ) : drawer ? (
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
                    <FileSearch className="size-5" aria-hidden />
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
                  <PanelLeftOpen className="size-5" aria-hidden />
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
                    <FileSearch className="size-5" aria-hidden />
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
                  <History className="size-5" aria-hidden />
                </button>
                {active ? (
                  <button
                    type="button"
                    aria-label="New chat"
                    title="New chat"
                    onClick={() => openThread(null)}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-grey-900 hover:bg-grey-50"
                  >
                    <SquarePen className="size-5" aria-hidden />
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
              <PanelLeftOpen className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => openThread(null)}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] border border-grey-200 px-3 text-sm font-bold text-grey-900 hover:bg-grey-50"
            >
              <SquarePen className="size-4" aria-hidden />
              New chat
            </button>
            </div>
            )}
          </header>
          <div ref={scroller} className={cn("flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-6", centeredEmpty && "hidden")}>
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
                      else send(message.text);
                    }}
                    onSave={(text) => patchMessage(message.id, { text, userState: "hover-edited", editedLabel: "Edited 2 mins ago" })}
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
                {askNext && (message.contextTitle || message.contextLabel) ? (
                  <Banner tone="info" title={message.contextTitle} className="mb-3">
                    {message.contextLabel}
                  </Banner>
                ) : null}
                {message.kind === "loading" ? (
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
                ) : message.kind === "interrupted" ? (
                  <div className="flex flex-col gap-3">
                    <p className="text-base leading-5 text-black">{message.text}</p>
                    <p className="flex items-center gap-1 text-sm leading-[18px] text-grey-700">
                      <AlertCircle className="size-4 shrink-0" aria-hidden />
                      Response was cut off
                    </p>
                    <ActionButton
                      variant="tertiary"
                      size="sm"
                      className="self-start"
                      onClick={() => {
                        const previous = messages[index - 1];
                        if (previous?.role === "user") send(previous.text);
                      }}
                    >
                      Try again
                    </ActionButton>
                  </div>
                ) : message.kind === "reply-error" ? (
                  <div className="flex flex-col gap-3">
                    <p className="text-base leading-5 text-black">{message.text}</p>
                    <ActionButton
                      variant="tertiary"
                      size="sm"
                      className="self-start"
                      onClick={() => {
                        const previous = messages[index - 1];
                        if (previous?.role === "user") send(previous.text);
                      }}
                    >
                      Try again
                    </ActionButton>
                  </div>
                ) : (
                <p className={cn("text-base text-black", ask ? "leading-5" : "leading-6")}>
                  {message.id === streamingId ? (
                    <StreamText text={spokenLead(stripCites(visibleReply(message)), message.blocks)} onDone={() => setStreamingId(null)} />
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
                {message.kind === "offtopic" ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <p className="text-sm leading-5 text-grey-700">Try asking:</p>
                    <div className="flex flex-wrap gap-1">
                      {examples.slice(0, 3).map((example) => (
                        <button
                          key={example.label}
                          type="button"
                          onClick={() => setDraft(example.prompt)}
                          className="inline-flex h-[30px] items-center gap-0.5 rounded-full border border-grey-100 bg-white px-2.5 py-1.5 text-sm leading-[18px] font-bold text-grey-700 hover:border-purple-600 hover:bg-purple-100 hover:text-purple-700 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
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
                {officerNote(message) ? (
                  <Banner
                    tone="info"
                    title={message.kind === "conflict" ? "These Sources Disagree" : "No Matching Document"}
                    className="mt-3"
                    action={
                      pageHeader && message.sources?.length ? (
                        <SourcesButton
                          sources={message.sources}
                          open={citedSources === message.sources}
                          onOpen={() => showSources(message.sources ?? null)}
                          chip={askNext}
                        />
                      ) : undefined
                    }
                  >
                    {officerNote(message)}
                  </Banner>
                ) : null}
                {message.kind === "clarify" && message.clarify ? (
                  <ClarificationCard
                    clarify={message.clarify}
                    answered={!message.demoLabel && index < messages.length - 1}
                    choice={messages[index + 1]?.role === "user" ? messages[index + 1].text : undefined}
                    onPick={(choice) => pickClarify(message, choice)}
                    onElse={() => setDraft("")}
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
                {pageHeader && message.sources && message.sources.length > 0 && !(askNext && message.kind === "conflict") ? (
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
                        : askNext && message.blocks?.length
                          ? replyPlain(message)
                          : replyText(message, isOfficer, pageHeader)
                    }
                    time={messageTime(message.at)}
                    onReport={askNext && isOfficer && message.kind !== "clarify" ? () => openReport(index) : undefined}
                    checkSearch={
                      chat45 && !pageHeader && isOfficer && message.kind !== "offtopic" && messages[index - 1]?.role === "user"
                        ? {
                            onOpen: () => checkSearch(messages[index - 1].text, message.sources),
                          }
                        : undefined
                    }
                  />
                  </div>
                ) : null}
                {askNext && message.id !== streamingId && index === messages.length - 1 && message.followUps?.length ? (
                  <FollowUps asks={message.followUps} disabled={busy} onAsk={send} />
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
            </div>
          ) : null}
          </>
        )}
      </div>

          <form
            className={cn(
              "px-5 pt-2 pb-4",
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
                <div className="flex flex-wrap justify-center gap-1">
                  {examples.map((example) => (
                    <button
                      key={example.label}
                      type="button"
                      onClick={() => setDraft(example.prompt)}
                      className="inline-flex h-[30px] items-center gap-0.5 rounded-full border border-grey-100 bg-white px-2.5 py-1.5 text-sm leading-[18px] font-bold text-grey-700 hover:border-purple-600 hover:bg-purple-100 hover:text-purple-700 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
                    >
                      <img src={sparkleIcon} alt="" className="size-4 shrink-0" />
                      {example.label}
                    </button>
                  ))}
                </div>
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
                  <button
                    type="button"
                    aria-label="Stop generating"
                    onClick={stopGenerating}
                    className={cn(
                      "ml-auto grid shrink-0 place-items-center bg-purple-600 text-white",
                      ask ? "size-9 rounded-[var(--radius-md)]" : "size-8 rounded-full",
                    )}
                  >
                    <Square className="size-3.5 fill-current" aria-hidden />
                  </button>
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
                  <ArrowUp className="size-4" aria-hidden />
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
              This is an AI-powered platform and can make mistakes. Please double-check responses.
            </p>
          </form>
          </div>
          {sourcesOpen && citedSources ? (
            <>
              <button
                type="button"
                aria-label="Close sources"
                className="fixed inset-0 z-40 bg-[rgba(18,18,18,0.4)] desktop:hidden"
                onClick={() => showSources(null)}
              />
              <SourcesPanel
                sources={citedSources}
                onClose={() => showSources(null)}
                onOpen={openPreview}
                more={pageHeader && isOfficer ? moreDocs : undefined}
                pane={pageHeader && isOfficer ? sourcePane : undefined}
                onPane={pageHeader && isOfficer ? setSourcePane : undefined}
                search={pageHeader && isOfficer ? { query: searchQuery, hits, searching, hideScore: askNext, cited: replySources, onFlag: askNext ? reportLatest : undefined, onOpenDoc: (id) => openPreview(id, replySources.find((source) => source.id === id) ?? (cited?.query === searchQuery.trim() ? cited.sources.find((source) => source.id === id) : undefined)) } : undefined}
                sheet
              />
              <SourcesPanel
                sources={citedSources}
                onClose={() => {
                  showSources(null);
                  if (isOfficer) toggleInspector(true);
                }}
                onOpen={openPreview}
                more={pageHeader && isOfficer ? moreDocs : undefined}
                pane={pageHeader && isOfficer ? sourcePane : undefined}
                onPane={pageHeader && isOfficer ? setSourcePane : undefined}
                search={pageHeader && isOfficer ? { query: searchQuery, hits, searching, hideScore: askNext, cited: replySources, onFlag: askNext ? reportLatest : undefined, onOpenDoc: (id) => openPreview(id, replySources.find((source) => source.id === id) ?? (cited?.query === searchQuery.trim() ? cited.sources.find((source) => source.id === id) : undefined)) } : undefined}
                className="desktop:col-span-4 desktop:m-0 desktop:w-auto desktop:min-w-0 desktop:rounded-none desktop:border-y-0 desktop:border-r-0 desktop:border-l desktop:border-grey-100 desktop:bg-white desktop:shadow-none"
              />
            </>
          ) : null}
          {ask && mobileSearchOpen ? (
            <button
              type="button"
              aria-label="Close Document Search Accuracy"
              className="fixed inset-0 z-40 bg-[rgba(18,18,18,0.4)] desktop:hidden"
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
              onFlag={askNext ? reportLatest : undefined}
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
              onFlag={askNext ? reportLatest : undefined}
              className={drawer ? "desktop:col-span-4 desktop:m-0 desktop:w-auto desktop:min-w-0 desktop:rounded-none desktop:border-y-0 desktop:border-r-0 desktop:border-l desktop:border-grey-100 desktop:bg-white desktop:shadow-none" : undefined}
            />
          ) : ask && isOfficer && !sourcesOpen ? (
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
                  <PanelRightOpen className="size-4" aria-hidden />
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
      {chat45 ? <DocumentPreviewDrawer docId={previewDocId} citation={previewCitation} onClose={() => { setPreviewDocId(null); setPreviewCitation(null); }} /> : null}
      {report ? (
        <ReportDialog
          reply={report.reply}
          flagged={report.flagged}
          onClose={() => setReport(null)}
          onSubmit={(filed) => {
            downloadDebug(report.question, report.reply, filed);
            setReport(null);
          }}
        />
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

/** ➗ Category Chip · Size=md · Status=Default. Add `rounded-full` for Outline Pill or `rounded-[6px]` for Outline Rect. */
const CATEGORY_CHIP =
  "inline-flex min-h-[30px] max-w-full items-center gap-0.5 bg-grey-25 px-2.5 py-1.5 text-sm leading-[18px] font-bold text-grey-700 inset-ring inset-ring-grey-100 hover:bg-purple-100 hover:inset-ring-purple-600 hover:text-purple-700 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none";

function SourcesButton({ sources, open, onOpen, chip = false }: { sources: Source[]; open: boolean; onOpen: () => void; chip?: boolean }) {
  const count = sources.length;
  const label = count === 1 ? "1 Source" : `${count} Sources`;
  if (chip) {
    return (
      <button type="button" aria-expanded={open} onClick={onOpen} className={cn(CATEGORY_CHIP, "rounded-full")}>
        {label}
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
    onFlag?: (sourceId: string) => void;
  };
  sheet?: boolean;
  className?: string;
}) {
  const accuracy = onPane && pane === "accuracy" && search;
  return (
    <section
      aria-label={accuracy ? "Document Search Accuracy" : "Sources"}
      className={cn(
        "flex-col overflow-hidden bg-white",
        sheet
          ? "fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-3.5rem)] flex-col rounded-t-[var(--radius-md)] bg-white pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-light-bg)] desktop:hidden"
          : "hidden desktop:flex desktop:min-h-0 desktop:flex-col",
        className,
      )}
    >
      <header className={cn("px-6 pt-6", onPane ? "pb-4" : "pb-2")}>
        <div className={cn("flex gap-4", onPane ? "items-center gap-2" : "items-start")}>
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
            <h2 className="min-w-0 flex-1 text-[20px] leading-7 font-bold text-black">Sources</h2>
          )}
          {sheet ? (
            <button
              type="button"
              aria-label="Close sources"
              onClick={onClose}
              className="shrink-0 rounded-[var(--radius-md)] p-3 text-black hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          ) : (
            <IconFullRoundedButton aria-label="Hide sources" title="Hide" onClick={onClose}>
              <SidebarToggleIcon className="size-5" />
            </IconFullRoundedButton>
          )}
        </div>
      </header>
      {accuracy ? (
        <div className="flex min-h-0 flex-1 flex-col">
          {search.query.trim() ? (
            <div className="px-6 pb-4">
              <div className="flex items-start gap-2 text-grey-500">
                <SearchIcon />
                <p className="min-w-0 flex-1 text-sm leading-5 text-grey-600">
                  Searched for <span className="font-bold text-black">{search.query.trim()}</span>
                </p>
              </div>
            </div>
          ) : null}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">
            {!search.query.trim() ? (
              <EmptySpot image={searchIllustration} title="No search yet" line={search.hideScore ? "Ask a question in the chat to see the sources behind the reply." : "Ask a question in the chat to see ranked documents, scores, and passages."} />
            ) : search.searching && !search.hideScore ? (
              <p className="py-12 text-center text-sm text-grey-400">Searching documents by meaning…</p>
            ) : search.hideScore ? (
              <AccuracyList sources={search.cited ?? []} onFlag={search.onFlag} onOpen={search.onOpenDoc ? (source) => search.onOpenDoc?.(source.id) : undefined} />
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
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-2">
        {sources.length === 0 && !(more && more.length > 0) ? (
          <div className="flex-1 px-5">
            <EmptySpot
              image={sourcesIllustration}
              title="No sources yet"
              line="Ask a question in the chat. The documents the answer cites appear here."
            />
          </div>
        ) : null}
        {sources.map((source, index) => (
          <button
            key={source.id}
            type="button"
            onClick={() => onOpen(source.id, source)}
            className={cn(
              "flex w-full gap-3 border-b border-grey-100 px-6 py-4 text-left hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
              !(more && more.length > 0) && "last:border-b-0",
            )}
          >
            <span className="w-4 shrink-0 text-xs leading-4 font-bold text-grey-600">{index + 1}</span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-xs leading-4 text-grey-400">{source.version} · {source.page} · {shortClause(source.clause)}</span>
              <span className="text-base leading-5 font-bold text-black">{source.name}</span>
              <span className="line-clamp-2 text-sm leading-[18px] text-grey-600">{source.passage}</span>
            </span>
          </button>
        ))}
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
function SourcePill({ sources, onOpen }: { sources: Source[]; onOpen: () => void }) {
  const [first, ...rest] = sources;
  return (
    <button
      type="button"
      onClick={onOpen}
      title={sources.map((source) => `${source.name} · ${source.clause}`).join("\n")}
      aria-label={`Source: ${sources.map((source) => source.name).join(", ")}`}
      className="mx-2 my-0.5 inline-flex h-[26px] max-w-[200px] items-center gap-1 rounded-full bg-grey-50 px-2 py-1.5 align-middle text-[11px] leading-[14px] font-bold text-grey-700 hover:inset-ring hover:inset-ring-grey-200 hover:text-black focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
    >
      <span className="min-w-0 truncate">{shortDocument(first.name)}</span>
      {rest.length ? <span className="shrink-0">+{rest.length}</span> : null}
    </button>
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
          onClick={() => setAll((value) => !value)}
          className="w-fit text-sm leading-5 font-bold text-purple-600 hover:underline focus-visible:rounded-[var(--radius-sm)] focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
        >
          {all ? "Show fewer" : `Show all ${items.length}`}
        </button>
      ) : null}
    </div>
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
        <div className="flex flex-col gap-0.5 rounded-[var(--radius-md)] bg-grey-50 px-4 py-3">
          <p className="text-2xl leading-8 font-bold text-black tabular-nums">{block.value}</p>
          <p className="text-sm leading-5 text-grey-700"><Rich text={block.label} cite={cite} /></p>
        </div>
      );
    case "table":
      return (
        <div className="@container overflow-hidden rounded-[var(--radius-md)] border border-grey-100" role="table">
          <div role="row" className="hidden bg-grey-50 text-xs leading-4 font-bold text-grey-700 @md:grid @md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <p role="columnheader" className="px-3 py-2">{block.columns[0]}</p>
            <p role="columnheader" className="px-3 py-2">{block.columns[1]}</p>
          </div>
          <div role="rowgroup" className="divide-y divide-grey-100 @md:border-t @md:border-grey-100">
            {block.rows.map(([label, value]) => (
              <div key={label} role="row" className="grid gap-0.5 px-3 py-2.5 text-sm leading-5 @md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @md:gap-0 @md:px-0">
                <p role="cell" className="font-bold text-black @md:px-3">{label}</p>
                <p role="cell" className="text-grey-700 [overflow-wrap:anywhere] @md:px-3">{value}</p>
              </div>
            ))}
          </div>
        </div>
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
    <div className="mt-2 flex flex-col gap-2">
      <p className="text-sm leading-5 font-bold text-grey-700">Ask next</p>
      <div className="flex flex-col items-start gap-2">
        {asks.map((ask) => (
          <button
            key={ask}
            type="button"
            disabled={disabled}
            onClick={() => onAsk(ask)}
            className={cn(CATEGORY_CHIP, "items-start rounded-[6px] text-left disabled:opacity-40")}
          >
            <ArrowRight aria-hidden className="mt-px size-4 shrink-0" />
            {ask}
          </button>
        ))}
      </div>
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
function StreamText({ text, onDone }: { text: string; onDone: () => void }) {
  const words = text.split(/(\s+)/);
  const [count, setCount] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? words.length : 0,
  );
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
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
  answered,
  choice,
  onPick,
  onElse,
}: {
  clarify: AskClarify;
  answered: boolean;
  choice?: string;
  onPick: (choice: string) => void;
  onElse: () => void;
}) {
  const [elseOn, setElseOn] = useState(false);
  if (answered) {
    const picked = choice === "Skip" ? "Skipped" : choice;
    return (
      <div className="mt-3 flex flex-col gap-1 rounded-[var(--radius-sm)] border border-grey-100 bg-white px-4 py-3">
        <div className="flex items-center gap-4">
          <p className="min-w-0 flex-1 text-base leading-5 font-bold text-black">Clarification questions</p>
          <p className="shrink-0 text-xs leading-4 text-grey-500">{clarify.index + 1} of {clarify.total} · Answered</p>
        </div>
        <p className="text-sm leading-[18px] text-grey-700">{clarify.prompt}</p>
        {picked ? <p className="text-sm leading-[18px] font-bold text-black">{picked}</p> : null}
      </div>
    );
  }
  return (
    <div className="mt-3 rounded-[var(--radius-sm)] border border-grey-100 bg-white p-4">
      <div className="flex items-center gap-4">
        <p className="min-w-0 flex-1 text-base leading-5 font-bold text-black">Clarification questions</p>
        <p className="shrink-0 text-xs leading-4 text-grey-500">{clarify.index + 1} of {clarify.total}</p>
      </div>
      <p className="mt-4 text-base leading-5 text-black">{clarify.prompt}</p>
      <div className="mt-4 flex flex-col gap-1">
        {clarify.options.map((option, index) => (
          <button
            key={option}
            type="button"
            onClick={() => onPick(option)}
            className="group flex items-center gap-3 border-b border-grey-100 px-2 py-3 text-left hover:rounded-[var(--radius-sm)] hover:border-transparent hover:bg-grey-50 focus-visible:rounded-[var(--radius-sm)] focus-visible:border-transparent focus-visible:bg-grey-50 focus-visible:outline-none"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-[var(--radius-md)] border border-grey-100 bg-grey-50 text-sm leading-[18px] font-bold text-grey-500 group-hover:bg-white group-hover:text-black group-focus-visible:bg-white group-focus-visible:text-black">{index + 1}</span>
            <span className="text-base leading-5 text-black">{option}</span>
          </button>
        ))}
        <div className="flex items-center justify-between gap-3 px-2 py-3">
          <button
            type="button"
            aria-pressed={elseOn}
            onClick={() => {
              setElseOn(true);
              onElse();
            }}
            className="group flex min-w-0 items-center gap-3 text-left focus-visible:outline-none"
          >
            <span
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-[var(--radius-md)] border border-grey-300 bg-grey-25/10 text-grey-400 group-hover:bg-grey-50",
                (elseOn ? "shadow-[0_0_0_4px_rgba(204,204,204,0.24)]" : "group-focus-visible:shadow-[0_0_0_4px_rgba(204,204,204,0.24)]"),
              )}
            >
              <ActionButtonIcon src={editIcon} />
            </span>
            <span className={cn("truncate text-base leading-5", elseOn ? "text-black" : "text-grey-300")}>Something else</span>
          </button>
          <button
            type="button"
            onClick={() => onPick("Skip")}
            className="inline-flex h-7 shrink-0 items-center rounded-[var(--radius-md)] border border-grey-300 bg-grey-25/10 px-3 text-sm leading-[18px] font-bold text-grey-700 hover:bg-grey-50 focus-visible:shadow-[0_0_0_4px_rgba(204,204,204,0.24)] focus-visible:outline-none"
          >
            Skip
          </button>
        </div>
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

function AnswerActions({
  text,
  time,
  checkSearch,
  onReport,
}: {
  text: string;
  time: string | null;
  checkSearch?: { onOpen: () => void };
  onReport?: () => void;
}) {
  const tipId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hover = useRef(false);
  const timer = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [tip, setTip] = useState(false);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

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

  return (
    <div className="flex min-h-7 items-center gap-3 text-grey-700">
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
          className="grid size-7 place-items-center rounded-[var(--radius-sm)] hover:bg-grey-50 hover:text-purple-600 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
        >
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        </button>
        <DlsTooltip id={tipId} open={tip} side="top" anchorRef={buttonRef}>
          {copied ? "Copied" : "Copy"}
        </DlsTooltip>
      </span>
      {onReport ? <ReportAction onOpen={onReport} /> : null}
      {time ? <span className="text-xs leading-4 text-grey-500">{time}</span> : null}
      {checkSearch ? (
        <button
          type="button"
          onClick={checkSearch.onOpen}
          className="inline-flex h-7 items-center gap-1.5 rounded-full border border-grey-200 bg-white px-2.5 text-xs leading-4 font-bold text-grey-700 hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
        >
          <FileSearch className="size-4" aria-hidden />
          Check search
        </button>
      ) : null}
    </div>
  );
}

type ReportedReply = Pick<AskReply, "text" | "kind" | "sources" | "contextLabel" | "blocks" | "layout">;

function ReportAction({ onOpen }: { onOpen: () => void }) {
  const tipId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [tip, setTip] = useState(false);
  return (
    <span className="relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Download a debug log"
        aria-describedby={tip ? tipId : undefined}
        onClick={onOpen}
        onMouseEnter={() => setTip(true)}
        onMouseLeave={() => setTip(false)}
        onFocus={() => setTip(true)}
        onBlur={() => setTip(false)}
        className="grid size-7 place-items-center rounded-[var(--radius-sm)] hover:bg-grey-50 hover:text-purple-600 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
      >
        <Download className="size-4" aria-hidden />
      </button>
      <DlsTooltip id={tipId} open={tip} side="top" anchorRef={buttonRef}>
        Download a debug log
      </DlsTooltip>
    </span>
  );
}

function ReportDialog({
  reply,
  flagged: initialFlagged,
  onClose,
  onSubmit,
}: {
  reply: ReportedReply;
  flagged: string[];
  onClose: () => void;
  onSubmit: (report: AskReport) => void;
}) {
  const titleId = useId();
  const noteId = useId();
  const sources = reply.sources ?? [];
  const citedIds = sources.map((source) => source.id);
  const [reasons, setReasons] = useState<string[]>(reply.kind === "conflict" ? ["Documents disagree"] : []);
  const [flagged, setFlagged] = useState<string[]>(() =>
    initialFlagged.length > 0 ? initialFlagged : reply.kind === "conflict" ? citedIds : [],
  );
  const [note, setNote] = useState("");
  const toggle = (list: string[], value: string) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  const ready = reasons.length > 0 || flagged.length > 0 || note.trim().length > 0;
  return (
    <JourneyDialog
      onClose={onClose}
      closeLabel="Close debug log"
      titleId={titleId}
      title="Download a debug log"
      subtitle="Saves a file with this answer and its sources, ready to share with the team. It doesn’t raise a ticket."
    >
      <div className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-sm leading-[18px] font-bold text-black">What went wrong?</legend>
          <div className="flex flex-wrap gap-2">
            {REPORT_REASONS.map((reason) => (
              <FilterChip key={reason} selected={reasons.includes(reason)} onClick={() => setReasons((current) => toggle(current, reason))}>
                {reason}
              </FilterChip>
            ))}
          </div>
        </fieldset>
        <fieldset className="flex flex-col">
          <legend className="mb-1 text-sm leading-[18px] font-bold text-black">Which sources are affected?</legend>
          <p className="mb-3 text-sm leading-5 text-grey-600">
            {sources.length > 1
              ? `Tick the sources that disagree. This reply cited ${sources.length}.`
              : "Tick all that apply. A conflict usually involves more than one."}
          </p>
          {sources.length === 0 ? (
            <p className="text-sm leading-5 text-grey-500">This reply did not cite a source.</p>
          ) : (
            <div className="flex flex-col">
              {sources.map((source, index) => (
                <label key={`${source.id}-${index}`} className="flex cursor-pointer items-start gap-3 border-b border-grey-100 py-3 last:border-b-0">
                  <input
                    type="checkbox"
                    checked={flagged.includes(source.id)}
                    onChange={() => setFlagged((current) => toggle(current, source.id))}
                    className="mt-0.5 size-4 shrink-0 accent-purple-600"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-5 font-bold text-black">#{index + 1} {source.name}</span>
                    <span className="block text-xs leading-4 text-grey-500">{source.version} · {source.clause}</span>
                    {sources.length > 1 && source.passage ? (
                      <span className="mt-1 line-clamp-2 block text-xs leading-4 text-grey-600">{source.passage}</span>
                    ) : null}
                  </span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
        <div className="flex flex-col gap-2">
          <label htmlFor={noteId} className="text-sm leading-[18px] font-bold text-black">
            Note <span className="font-normal text-grey-500">(optional)</span>
          </label>
          <textarea
            id={noteId}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            placeholder="What should the answer have said?"
            className="w-full resize-none rounded-[var(--radius-sm)] border border-grey-200 px-3 py-2 text-sm leading-5 text-black placeholder:text-grey-400 focus-visible:border-purple-600 focus-visible:outline-none"
          />
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center rounded-[var(--radius-md)] border border-grey-200 px-4 text-sm leading-[18px] font-bold text-grey-700 hover:bg-grey-50 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!ready}
            onClick={() => onSubmit({ reasons, flagged, note })}
            className="inline-flex h-10 items-center rounded-[var(--radius-md)] bg-purple-600 px-4 text-sm leading-[18px] font-bold text-white hover:bg-purple-700 focus-visible:shadow-[0_0_0_2px_var(--color-purple-300)] focus-visible:outline-none disabled:bg-grey-100 disabled:text-grey-400"
          >
            Download debug log
          </button>
        </div>
      </div>
    </JourneyDialog>
  );
}

function ChatList({
  threads,
  activeId,
  onOpen,
  onDelete,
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
  className,
}: {
  threads: Thread[];
  activeId: string | null;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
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
  className?: string;
}) {
  const toggleButton = dlsToggle ? "size-6 text-grey-500 hover:text-grey-900" : "size-10 rounded-[8px] text-grey-500";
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
            {libraryToggle ? <SidebarToggleIcon className="size-5" /> : <PanelLeftOpen className={drawer ? "size-5" : "size-4"} aria-hidden />}
          </button>
          {drawer && onNew ? (
            <button
              type="button"
              aria-label="New chat"
              onClick={onNew}
              className="grid size-10 place-items-center rounded-[8px] text-grey-500 hover:bg-grey-75"
            >
              <SquarePen className="size-5" aria-hidden />
            </button>
          ) : null}
        </div>
      ) : null}
      <div className={cn(collapsed && "desktop:hidden", "flex min-h-0 flex-1 flex-col")}>
      {drawer ? (
        <>
          <div className={cn("flex items-center justify-end", dlsToggle ? "px-5 pt-6" : "px-3 pt-5")}>
            {onDismiss ? (
              <button
                type="button"
                aria-label="Close chats"
                onClick={onDismiss}
                className={cn("grid place-items-center desktop:hidden", toggleButton, !dlsToggle && "hover:bg-grey-50")}
              >
                {libraryToggle ? <SidebarToggleIcon className="size-5" /> : <PanelLeftClose className="size-5" aria-hidden />}
              </button>
            ) : null}
            {onHide ? (
              <button
                type="button"
                aria-label="Hide chats"
                onClick={onHide}
                className={cn("hidden place-items-center desktop:grid", toggleButton, !dlsToggle && "hover:bg-grey-75")}
              >
                {libraryToggle ? <SidebarToggleIcon className="size-5" /> : <PanelLeftClose className="size-5" aria-hidden />}
              </button>
            ) : null}
          </div>
          {onNew ? (
            <button
              type="button"
              onClick={onNew}
              className="mx-3 mt-4 flex h-9 items-center gap-2 rounded-[8px] px-2 text-left text-sm leading-5 font-bold text-grey-900 hover:bg-grey-75 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none"
            >
              <SquarePen className="size-5 shrink-0 text-grey-500" aria-hidden />
              New chat
            </button>
          ) : null}
          <p className="px-5 pt-6 pb-1 text-xs leading-4 text-grey-500">Chats</p>
          {threads.length === 0 ? null : (
            <ul className="flex flex-1 flex-col overflow-y-auto px-2 pb-3">
              {threads.map((thread) => (
                <li key={thread.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => onOpen(thread.id)}
                    aria-current={thread.id === activeId ? "true" : undefined}
                    className={cn(
                      "flex h-[60px] w-full flex-col justify-center gap-0.5 rounded-[8px] pr-9 pl-3 text-left",
                      thread.id === activeId ? "bg-grey-75" : "hover:bg-grey-75",
                    )}
                  >
                    <span className="truncate text-sm leading-5 text-grey-900">{thread.title}</span>
                    <span className="truncate text-xs leading-4 text-grey-500">{drawerStamp(thread.updatedAt)}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${thread.title}`}
                    onClick={() => onDelete(thread.id)}
                    className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 place-items-center rounded-[6px] text-grey-500 opacity-0 group-hover:opacity-100 hover:bg-grey-100 hover:text-grey-900 focus-visible:opacity-100"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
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
              <X className="size-5" aria-hidden />
            </button>
          </div>
          {onNew ? (
            <button
              type="button"
              onClick={onNew}
              className="mx-3 mb-2 flex h-11 w-[calc(100%-1.5rem)] items-center justify-center gap-2 rounded-[8px] border border-grey-200 text-sm leading-[18px] font-bold text-grey-900 hover:bg-grey-50"
            >
              <SquarePen className="size-4 shrink-0" aria-hidden />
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
            <PanelLeftClose className="size-4" aria-hidden />
          </button>
        ) : null}
        {onHide ? (
          <button
            type="button"
            aria-label="Hide chats"
            onClick={onHide}
            className="hidden size-8 shrink-0 place-items-center rounded-[8px] border border-grey-200 bg-white text-grey-900 hover:bg-grey-50 desktop:grid"
          >
            <PanelLeftClose className="size-4" aria-hidden />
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
          <SquarePen className="size-4 shrink-0" aria-hidden />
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
                  <Trash2 className="size-4" aria-hidden />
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

function AccuracyList({ sources, onFlag, onOpen }: { sources: Source[]; onFlag?: (sourceId: string) => void; onOpen?: (source: Source) => void }) {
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
              {onFlag ? (
                <button
                  type="button"
                  onClick={() => onFlag(source.id)}
                  aria-label={`Flag ${source.name}`}
                  className="inline-flex items-center gap-1 text-sm font-bold text-grey-700 hover:text-purple-600"
                >
                  <Flag className="size-4" aria-hidden />
                  Flag
                </button>
              ) : null}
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
  onFlag,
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
  onFlag?: (sourceId: string) => void;
  className?: string;
}) {
  return (
    <section
      aria-label="Document Search Accuracy Inspector"
      className={cn(
        "flex-col overflow-hidden",
        embedded
          ? sheet
            ? "fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-4.5rem)] min-h-[70dvh] flex-col rounded-t-[12px] border border-grey-100 bg-white shadow-[0px_6px_20px_rgba(18,18,18,0.08)] desktop:hidden"
            : "hidden desktop:m-2 desktop:flex desktop:h-auto desktop:min-h-0 desktop:w-[380px] desktop:shrink-0 desktop:flex-col desktop:rounded-[12px] desktop:border desktop:border-grey-100 desktop:bg-white desktop:shadow-[0_1px_2px_0_#1212120d]"
          : "flex min-h-[640px] flex-col rounded-[12px] border border-grey-100 bg-white shadow-[0_1px_2px_0_#1212120d] xl:col-span-5",
        className,
      )}
    >
      <header className={cn("flex flex-col gap-3 px-6 py-6", !embedded && "border-b border-grey-100")}>
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-purple-50 text-purple-600">
            <FileText className="size-4" aria-hidden />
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
                <PanelRightClose className="size-4" aria-hidden />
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
          <AccuracyList sources={cited} onFlag={onFlag} onOpen={onOpenDoc ? (source) => onOpenDoc(source.id) : undefined} />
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
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5 shrink-0" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
