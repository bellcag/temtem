import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import { ArrowRight, Bot, Send, Sparkles, User, X } from "lucide-react";
import { useApp, type Role } from "@/lib/app-state";
import type { Unit } from "@/lib/tenancy-data";
import { isV41Session } from "@/lib/process-v31-preview";

type ChatMessage = { role: "user" | "assistant"; content: string };

type V41AssistantValue = {
  open: boolean;
  openWith: (prefill?: string, documentName?: string) => void;
  openAbout: (documentName: string) => void;
};

const V41AssistantContext = createContext<V41AssistantValue | null>(null);

export function useV41Assistant() {
  const value = useContext(V41AssistantContext);
  if (!value) throw new Error("V41AssistantProvider missing");
  return value;
}

/** Same prompts as tempo1 `getSuggestedQuestion`. */
export function v41SuggestedQuestion(role: Role, unit?: Unit) {
  if (role === "officer") {
    return "What are the key permit requirements for F&B tenants at T3?";
  }
  if (unit?.tenancyType === "F&B" && unit?.terminal === "T3") {
    return "What documents do I need to prepare for renovation works at T3?";
  }
  return "What maintenance reports are required for my tenancy type?";
}

function replyFor(question: string) {
  const q = question.toLowerCase();
  if (q.includes("joint site inspection") || q.includes("jsi")) {
    return "Yes — a Joint Site Inspection (JSI) is required before you can submit a permit application via OneCal 3.0. For T1 and T3 permit types you'll need to book an appointment; T2 and T4 are walk-in. After the inspection, you'll sign and submit the JSI Form.\n\nI've found the JSI Form in your Document Library.";
  }
  if (q.includes("fcu") || q.includes("maintenance")) {
    return "FCU servicing reports must be submitted every 3 months via TOPAZ. As of July 2025, reports must include equipment serial numbers and be certified by a CAG-approved vendor.\n\nSee the Maintenance Reporting Guide in your Document Library for full details.";
  }
  if (q.includes("document") && q.includes("renovation")) {
    return "For renovation works at T3, you'll need to prepare:\n\n• Detailed Design Drawings (elevation plans, endorsed by QP)\n• Electrical Layout Drawings (endorsed by LEW)\n• Work Schedule and Method Statement\n• Hoarding Plan\n\nThese are listed in the Renovation Requirements document. Would you like me to link you to it?";
  }
  if (q.includes("permit") && (q.includes("t1") || q.includes("t3"))) {
    return 'T1 and T3 permit applications require a booked Joint Site Inspection appointment before submission. T2 and T4 permits allow walk-in inspections. The permit type is terminal-specific — your unit at T3 would use "Permit to Work — T3".';
  }
  return "Based on your tenancy context, I can help with process questions, document requirements, and contact information. For specific queries about your unit, please ensure the correct unit is selected.\n\nIf I cannot answer your question confidently, please contact your Project Officer — Gary Ong at gary.ong@cag.com.sg.";
}

export function V41AssistantProvider({ children }: { children: ReactNode }) {
  const { role, unit, setUnit, units } = useApp();
  const [open, setOpen] = useState(false);
  const [prefill, setPrefill] = useState("");
  const [documentContext, setDocumentContext] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const openWith = (nextPrefill?: string, documentName?: string) => {
    if (nextPrefill) setPrefill(nextPrefill);
    if (documentName) setDocumentContext(documentName);
    setOpen(true);
  };

  const openAbout = (documentName: string) => {
    setDocumentContext(documentName);
    setPrefill(`Tell me about ${documentName}`);
    setOpen(true);
  };

  return (
    <V41AssistantContext.Provider value={{ open, openWith, openAbout }}>
      {children}
      <V41AssistantPanel
        open={open}
        prefill={prefill}
        documentContext={documentContext}
        onClose={() => {
          setOpen(false);
          setPrefill("");
          setDocumentContext(null);
        }}
        messages={messages}
        addMessage={(message) => setMessages((prev) => [...prev, message])}
        role={role}
        unit={unit}
        units={units}
        onUnit={(next) => setUnit(next)}
      />
    </V41AssistantContext.Provider>
  );
}

function V41AssistantPanel({
  open,
  prefill,
  documentContext,
  onClose,
  messages,
  addMessage,
  role,
  unit,
  units,
  onUnit,
}: {
  open: boolean;
  prefill: string;
  documentContext: string | null;
  onClose: () => void;
  messages: ChatMessage[];
  addMessage: (message: ChatMessage) => void;
  role: Role;
  unit: Unit;
  units: Unit[];
  onUnit: (unit: Unit) => void;
}) {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!open || !prefill) return;
    setInput(prefill);
    inputRef.current?.focus();
  }, [open, prefill]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  if (!open) return null;

  const suggested = v41SuggestedQuestion(role, unit);
  const showUnit = role !== "officer" && Boolean(unit);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    addMessage({ role: "user", content: text });
    setInput("");
    setIsTyping(true);
    timer.current = window.setTimeout(() => {
      addMessage({ role: "assistant", content: replyFor(text) });
      setIsTyping(false);
    }, 1200);
  };

  return (
    <>
      <div className="fixed inset-0 z-[80] bg-[#101828]/20" onClick={onClose} />
      <div className="v41-ai-slide fixed top-0 right-0 z-[90] flex h-full w-full max-w-md flex-col border-l border-[#EAECF0] bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-[#EAECF0] p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5EEFC]">
              <Bot className="h-4 w-4 text-[#7A35B0]" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#1D2939]">AI Assistant</div>
              <div className="text-xs text-[#667085]">Powered by TeMPo knowledge base</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 hover:bg-[#F2F4F7]"
            aria-label="Close"
          >
            <X className="h-5 w-5 text-[#667085]" />
          </button>
        </div>

        {showUnit ? (
          <div className="border-b border-[#F2F4F7] bg-[#F9FAFB] px-4 py-2">
            <label className="mb-1 block text-xs text-[#667085]" htmlFor="v41-ai-unit">
              Context unit
            </label>
            <select
              id="v41-ai-unit"
              value={unit.id}
              onChange={(event) => {
                const next = units.find((row) => row.id === event.target.value);
                if (next) onUnit(next);
              }}
              className="w-full cursor-pointer appearance-none rounded-lg border border-[#D0D5DD] bg-white px-3 py-2 text-sm focus:border-[#7A35B0] focus:ring-2 focus:ring-[#7A35B0]/20 focus:outline-none"
            >
              {units.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.unitNo} · {row.terminal} · {row.tenancyType}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {documentContext ? (
          <div className="border-b border-[#EBD9F9] bg-[#F5EEFC] px-4 py-2">
            <div className="text-xs font-bold text-[#652B93]">Document context</div>
            <div className="text-sm text-[#502276]">{documentContext}</div>
          </div>
        ) : null}

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <div className="py-8 text-center">
              <Bot className="mx-auto mb-3 h-10 w-10 text-[#D0D5DD]" />
              <p className="mb-4 text-sm text-[#667085]">
                Ask me about process steps, documents, or requirements for your tenancy.
              </p>
              <button
                type="button"
                onClick={() => setInput(suggested)}
                className="text-sm font-normal text-[#7A35B0] hover:text-[#652B93]"
              >
                Try: "{suggested}"
              </button>
            </div>
          ) : null}

          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  message.role === "user" ? "bg-[#7A35B0]" : "bg-[#F2F4F7]"
                }`}
              >
                {message.role === "user" ? (
                  <User className="h-3.5 w-3.5 text-white" />
                ) : (
                  <Bot className="h-3.5 w-3.5 text-[#475467]" />
                )}
              </div>
              <div
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                  message.role === "user" ? "bg-[#7A35B0] text-white" : "bg-[#F2F4F7] text-[#1D2939]"
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {isTyping ? (
            <div className="flex gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F2F4F7]">
                <Bot className="h-3.5 w-3.5 text-[#475467]" />
              </div>
              <div className="rounded-xl bg-[#F2F4F7] px-4 py-3">
                <div className="flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#98A2B3]" style={{ animationDelay: "0ms" }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#98A2B3]" style={{ animationDelay: "150ms" }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#98A2B3]" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          ) : null}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-[#EAECF0] p-4">
          <div className="flex gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask a question..."
              rows={2}
              className="w-full flex-1 resize-none rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-2.5 text-sm placeholder:text-[#98A2B3] focus:border-[#7A35B0] focus:ring-2 focus:ring-[#7A35B0]/20 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={!input.trim()}
              className="inline-flex items-center justify-center self-end rounded-lg bg-[#7A35B0] px-3 py-2.5 text-white hover:bg-[#652B93] active:bg-[#502276] disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-xs text-[#98A2B3]">
            Answers are based on your Document Library. For live system data, use the relevant external system.
          </p>
        </div>
      </div>
    </>
  );
}

/** Home entry from tempo1 Dashboard: one suggested question, then the panel. */
export function V41SuggestedQuestion() {
  const { role, unit } = useApp();
  const { openWith } = useV41Assistant();
  const question = v41SuggestedQuestion(role, unit);
  return (
    <button
      type="button"
      onClick={() => openWith(question)}
      className="group w-full rounded-xl border border-[#EBD9F9] bg-[#F5EEFC] p-4 text-left transition-colors hover:bg-[#EBD9F9]/50"
    >
      <div className="flex items-start gap-3">
        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#7A35B0]" />
        <div>
          <div className="mb-1 text-xs font-bold tracking-wide text-[#652B93] uppercase">
            Suggested question
          </div>
          <div className="text-sm text-[#1D2939]">{question}</div>
        </div>
        <ArrowRight className="mt-1 ml-auto h-4 w-4 shrink-0 text-[#A45FD9] transition-transform group-hover:translate-x-0.5" />
      </div>
    </button>
  );
}

/** Document detail action from tempo1: context plus “Tell me about {name}”. */
export function V41AskAboutDocument({ name }: { name: string }) {
  const location = useLocation();
  const { openAbout } = useV41Assistant();
  if (!isV41Session(location.pathname)) return null;
  return (
    <button
      type="button"
      onClick={() => openAbout(name)}
      className="inline-flex items-center gap-2 text-sm font-bold text-[#652B93] hover:text-[#502276]"
      aria-label="Ask AI about this document"
    >
      Ask AI assistant
    </button>
  );
}
