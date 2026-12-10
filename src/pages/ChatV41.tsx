import { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import {
  agentErrorMessage,
  clearLiveSession,
  createConversation,
  getMe,
  hasLiveSession,
  listDocuments,
  openDocument,
  restoreLiveSession,
  searchDocuments,
  streamAgent,
  type AgentEvent,
  type LiveDocument,
  type LiveUnit,
} from "@/lib/tempo-live-agent";
import { LiveSignIn } from "@/components/v41/LiveSignIn";

const PROMPTS = [
  { id: "fnb-t3", category: "Conceptual", label: "F&B permits at T3", prompt: "What are the key permit requirements for F&B tenants at T3?" },
  { id: "clause-3-2-21", category: "Clause Lookup", label: "Clause 3.2.21 noisy works", prompt: "What does section 3.2.21 of the Renovation Requirements say?" },
  { id: "clause-5-9-10-v", category: "Clause Lookup", label: "Clause 5.9.10 (v) fire alarm", prompt: "Show me item (v) of clause 5.9.10 in the Renovation Requirements." },
  { id: "hot-works-proc", category: "Procedural", label: "Hot work permit steps", prompt: "We need to do some welding in our unit. Walk me through everything we have to do for the hot works, according to the Renovation Requirements." },
  { id: "sprinkler-drain", category: "Procedural", label: "Isolate fire alarm & drain sprinkler", prompt: "How do we get the fire alarm isolated and the sprinkler system drained for our renovation? Give me the whole process." },
  { id: "floor-protection-t4", category: "Conceptual", label: "Floor protection & T4 marble", prompt: "How must we protect the floor along the route we use to bring materials in, and is anything different in Terminal 4?" },
];

const TRADE: Record<string, string> = {
  GENERAL_MERCHANDISE: "General merchandise",
  SERVICES: "Services",
  FOOD_AND_BEVERAGE: "Food and beverage",
  DUTY_FREE_SHOP: "Duty-free",
  CONC_SERVICES: "Concession services",
  PAYMENT: "Payment",
  CONC_GENERAL_MERCH: "Concession general merchandise",
};
const ZONE: Record<string, string> = { A: "Airside", L: "Landside" };
const ALL = "all";

type Citation = {
  document_id: string;
  document_name: string;
  text: string;
  heading?: string | null;
  page_start?: number | null;
  version?: number | null;
  effective_date?: string | null;
};
type Step = { stepId: string; kind: string; status: string; text: string };
type Turn = {
  id: string;
  query: string;
  text: string;
  status: "streaming" | "done" | "error";
  error?: string;
  citations: Citation[];
  steps: Step[];
};

function unitLabel(unit: LiveUnit) {
  return `${unit.outlet || unit.tenant?.name || "Unit"} · ${unit.terminal} · ${unit.unit_no}`;
}

function unitTags(unit: LiveUnit) {
  return [unit.terminal, ZONE[unit.zone] ?? unit.zone, TRADE[unit.trade_type] ?? unit.trade_type];
}

function BotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M12 8V4H8" />
      <rect width="16" height="12" x="4" y="8" rx="2" />
      <path d="M2 14h2" />
      <path d="M20 14h2" />
      <path d="M15 13v2" />
      <path d="M9 13v2" />
    </svg>
  );
}

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={index} className="font-bold">{part.slice(2, -2)}</strong>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function Answer({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).filter(Boolean);
  return (
    <div className="flex flex-col gap-3 text-[16px] leading-6 text-black">
      {blocks.map((block, index) => {
        const lines = block.split("\n");
        if (lines.every((line) => /^\s*([-*]|\d+[.)])\s+/.test(line))) {
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {lines.map((line) => (
                <li key={line}>{inline(line.replace(/^\s*([-*]|\d+[.)])\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        return <p key={index} className="whitespace-pre-wrap">{inline(block)}</p>;
      })}
    </div>
  );
}

function applyEvent(turn: Turn, event: AgentEvent): Turn {
  if (event.type === "reasoning") {
    const text = event.text ?? (event.delta ? `${turn.steps.find((step) => step.stepId === event.step_id)?.text ?? ""}${event.delta}` : "");
    const next: Step = { stepId: event.step_id || "step", kind: event.kind || "planning", status: event.status || "loading", text: text || event.detail?.tool_label || event.detail?.tool || "" };
    const exists = turn.steps.some((step) => step.stepId === next.stepId);
    return { ...turn, steps: exists ? turn.steps.map((step) => (step.stepId === next.stepId ? next : step)) : [...turn.steps, next] };
  }
  if (event.type === "response") return { ...turn, text: `${turn.text}${event.text ?? ""}` };
  if (event.type === "citation") {
    return {
      ...turn,
      citations: [
        ...turn.citations,
        {
          document_id: event.document_id ?? "",
          document_name: event.document_name ?? "Document",
          text: event.text ?? "",
          heading: event.heading,
          page_start: event.page_start,
          version: event.version,
          effective_date: event.effective_date,
        },
      ],
    };
  }
  if (event.type === "error") return { ...turn, status: "error", error: event.message || "The assistant could not finish this reply." };
  return turn;
}

export function ChatV41Page() {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [units, setUnits] = useState<LiveUnit[]>([]);
  const [unitId, setUnitId] = useState(ALL);
  const [documents, setDocuments] = useState<LiveDocument[]>([]);
  const [documentId, setDocumentId] = useState(ALL);
  const [inspector, setInspector] = useState(true);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<LiveDocument[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const conversationId = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  const selected = documents.find((doc) => doc.document_id === documentId);
  const unit = units.find((item) => item.unit_id === unitId);
  const tags = unit ? unitTags(unit) : ["All Terminals", "All Zones", "All Tenant Types"];
  const documentName = selected?.name ?? "All Documents (Document Library)";

  useEffect(() => {
    let live = true;
    restoreLiveSession().then(async (ok) => {
      if (!live) return;
      if (ok) {
        setSignedIn(true);
        const me = await getMe().catch(() => null);
        if (live && me) setUnits(me.units);
      }
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    listDocuments(unitId === ALL ? undefined : unitId)
      .then((items) => {
        if (live) setDocuments(items);
      })
      .catch(() => {
        if (live) setDocuments([]);
      });
    return () => {
      live = false;
    };
  }, [signedIn, unitId]);

  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [turns, streaming]);

  useEffect(() => {
    const q = query.trim();
    if (!signedIn || !q) {
      setHits(null);
      setSearchError("");
      return;
    }
    let live = true;
    setSearching(true);
    const timer = window.setTimeout(() => {
      searchDocuments(q, unitId === ALL ? undefined : unitId)
        .then((items) => {
          if (!live) return;
          setHits(items);
          setSearchError("");
        })
        .catch((error: unknown) => {
          if (!live) return;
          setHits([]);
          setSearchError(error instanceof Error ? error.message : "Couldn’t search documents.");
        })
        .finally(() => {
          if (live) setSearching(false);
        });
    }, 300);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [query, signedIn, unitId]);

  function resetChat() {
    abortRef.current?.abort();
    conversationId.current = null;
    setTurns([]);
    setStreaming(false);
  }

  function chooseUnit(next: string) {
    setUnitId(next);
    resetChat();
  }

  function chooseDocument(next: string) {
    setDocumentId(next);
    resetChat();
  }

  async function send(text: string) {
    const queryText = text.trim();
    if (!queryText || streaming) return;
    if (!hasLiveSession()) {
      setSignedIn(false);
      return;
    }
    setDraft("");
    setQuery(queryText);
    const id = crypto.randomUUID();
    setTurns((current) => [...current, { id, query: queryText, text: "", status: "streaming", citations: [], steps: [] }]);
    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      if (!conversationId.current) {
        conversationId.current = await createConversation({
          unitId: unitId === ALL ? undefined : unitId,
          documentId: documentId === ALL ? undefined : documentId,
        });
      }
      await streamAgent({
        query: queryText,
        conversationId: conversationId.current,
        clientMessageId: id,
        signal: controller.signal,
        onEvent: (event) => {
          setTurns((current) => current.map((turn) => (turn.id === id ? applyEvent(turn, event) : turn)));
        },
      });
      setTurns((current) => current.map((turn) => (turn.id === id && turn.status === "streaming" ? { ...turn, status: "done" } : turn)));
    } catch (error) {
      if (controller.signal.aborted) {
        setTurns((current) => current.map((turn) => (turn.id === id ? { ...turn, status: "done" } : turn)));
      } else {
        const message = agentErrorMessage(error);
        setTurns((current) => current.map((turn) => (turn.id === id ? { ...turn, status: "error", error: message } : turn)));
        if (message.includes("Sign in")) {
          clearLiveSession();
          setSignedIn(false);
        }
      }
    } finally {
      setStreaming(false);
    }
  }

  const placeholder = documentId === ALL ? "Ask about process steps, documents, or requirements..." : `Tell me about ${documentName}`;

  if (!ready) {
    return <p className="py-16 text-center text-sm text-grey-400">Loading</p>;
  }

  if (!signedIn) {
    return (
      <LiveSignIn
        onSignedIn={async () => {
          setSignedIn(true);
          const me = await getMe().catch(() => null);
          if (me) setUnits(me.units);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 pt-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] leading-9 font-bold text-black">AI Assistant & Retrieval Test</h1>
          <p className="mt-1 max-w-[640px] text-sm leading-[18px] text-grey-500">
            Chat with the TeMPo policy agent and inspect document search retrieval accuracy.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label className="text-sm font-bold text-grey-500" htmlFor="v41-unit">For</label>
            <select
              id="v41-unit"
              value={unitId}
              onChange={(event) => chooseUnit(event.target.value)}
              className="h-10 rounded-[8px] border border-grey-200 bg-white px-3 text-sm text-black outline-none"
            >
              <option value={ALL}>All units</option>
              {units.map((item) => (
                <option key={item.unit_id} value={item.unit_id}>{unitLabel(item)}</option>
              ))}
            </select>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span key={tag} className="rounded-full bg-grey-100 px-2.5 py-1 text-xs font-bold text-grey-700">{tag}</span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setInspector((open) => !open)}
          className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-grey-200 bg-white px-3 text-sm font-bold text-black"
        >
          <SearchIcon />
          {inspector ? "Hide Search Inspector" : "Show Search Inspector"}
        </button>
      </div>

      <div className={inspector ? "grid items-stretch gap-5 xl:grid-cols-12" : "mx-auto w-full max-w-[760px]"}>
        <section aria-label="AI Assistant" className={`flex min-h-[640px] flex-col overflow-hidden rounded-[12px] border border-grey-100 bg-white shadow-[0_1px_2px_0_#1212120d] ${inspector ? "xl:col-span-7" : ""}`}>
          <header className="flex items-center justify-between gap-3 border-b border-grey-100 px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-purple-100 text-purple-600">
                <BotIcon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-base font-bold text-black">AI Assistant</p>
                <p className="text-xs text-grey-500">Powered by TeMPo knowledge base</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {streaming ? (
                <button type="button" onClick={() => abortRef.current?.abort()} className="h-8 rounded-[8px] border border-grey-200 px-3 text-sm font-bold">Stop</button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setDraft("");
                  resetChat();
                }}
                className="h-8 rounded-[8px] border border-grey-200 px-3 text-sm font-bold"
              >
                New chat
              </button>
            </div>
          </header>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-200 bg-purple-100 px-5 py-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-purple-700">Document context</p>
              <p className="truncate text-base text-black">{documentName}</p>
              {documentId !== ALL ? (
                <p className="text-[11px] text-grey-600">Searches in this chat stay in this scope. Change it to start a new chat.</p>
              ) : null}
            </div>
            <select
              aria-label="Document context"
              value={documentId}
              onChange={(event) => chooseDocument(event.target.value)}
              className="h-10 w-full rounded-[8px] border border-purple-200 bg-white px-3 text-sm sm:w-[280px]"
            >
              <option value={ALL}>All Documents (Document Library)</option>
              {documents.map((doc) => (
                <option key={doc.document_id} value={doc.document_id}>{doc.name}</option>
              ))}
            </select>
          </div>
          <div ref={scroller} className="flex-1 overflow-y-auto px-5 py-6">
            {!ready ? (
              <p className="py-16 text-center text-sm text-grey-400">Loading chat</p>
            ) : turns.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-5 py-8 text-center">
                <BotIcon className="size-14 text-grey-200" />
                <p className="max-w-[420px] text-base leading-6 text-grey-500">Ask me about process steps, documents, or requirements for your tenancy.</p>
                <button type="button" onClick={() => setDraft(PROMPTS[0].prompt)} className="max-w-[460px] text-base text-purple-600">
                  Try: “{PROMPTS[0].prompt}”
                </button>
                <div className="mt-3 flex max-w-[560px] flex-col items-center gap-2.5">
                  <span className="text-[11px] font-bold tracking-wide text-grey-400 uppercase">Sample retrieval accuracy prompts</span>
                  <div className="flex flex-wrap justify-center gap-2">
                    {PROMPTS.map((prompt) => (
                      <button key={prompt.id} type="button" onClick={() => setDraft(prompt.prompt)} disabled={streaming} className="flex items-center gap-1.5 rounded-full border border-grey-200 bg-white px-3 py-1.5 hover:border-purple-400 hover:bg-purple-100">
                        <span className="rounded-[4px] bg-grey-100 px-1.5 py-0.5 text-[11px] font-bold text-grey-700">{prompt.category}</span>
                        <span className="text-xs text-grey-800">{prompt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {turns.map((turn) => (
                  <div key={turn.id} className="flex flex-col gap-3">
                    <div className="flex justify-end">
                      <p className="max-w-[85%] rounded-[12px] bg-purple-600 px-4 py-3 text-base leading-6 text-white">{turn.query}</p>
                    </div>
                    <div className="max-w-[92%] rounded-[12px] border border-grey-100 bg-white p-4">
                      {turn.steps.length > 0 ? (
                        <details className="mb-3 rounded-[8px] border border-grey-100 px-3 py-2" open={turn.status === "streaming"}>
                          <summary className="cursor-pointer text-sm font-bold text-grey-800">Retrieval trace ({turn.steps.length})</summary>
                          <ul className="mt-2 flex flex-col gap-1 text-sm text-grey-600">
                            {turn.steps.map((step) => (
                              <li key={step.stepId}>{step.status === "loading" ? "Searching knowledge base…" : step.text || step.kind}</li>
                            ))}
                          </ul>
                        </details>
                      ) : null}
                      {turn.text ? <Answer text={turn.text} /> : turn.status === "streaming" ? <p className="text-sm text-grey-400">Writing a reply…</p> : null}
                      {turn.error ? (
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <p className="text-sm text-error-600">{turn.error}</p>
                          <button type="button" onClick={() => send(turn.query)} className="text-sm font-bold text-purple-600">Try again</button>
                        </div>
                      ) : null}
                      {turn.citations.length > 0 ? (
                        <div className="mt-4 flex flex-col gap-2">
                          <p className="text-sm font-bold">Cited sources</p>
                          {turn.citations.map((citation, index) => (
                            <div key={`${citation.document_id}-${index}`} className="flex items-start justify-between gap-3 rounded-[8px] border border-grey-100 p-3">
                              <div className="min-w-0">
                                <p className="text-sm font-bold">{index + 1}. {citation.document_name}</p>
                                <p className="text-xs text-grey-500">{[citation.heading, citation.page_start ? `p. ${citation.page_start}` : "", citation.version ? `v${citation.version}` : ""].filter(Boolean).join(" · ")}</p>
                                <p className="mt-1 text-sm text-grey-700">{citation.text}</p>
                              </div>
                              {citation.document_id ? (
                                <button type="button" onClick={() => openDocument(citation.document_id)} className="shrink-0 text-sm font-bold text-purple-600">Open</button>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send(draft);
            }}
            className="border-t border-grey-100 px-5 pt-3.5 pb-4"
          >
            <div className="flex items-end gap-2.5">
              <div className={`flex-1 rounded-[12px] border border-purple-600 bg-white px-3.5 py-2.5 ${streaming ? "opacity-70" : ""}`}>
                <textarea
                  rows={2}
                  value={draft}
                  disabled={streaming}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void send(draft);
                    }
                  }}
                  placeholder={placeholder}
                  aria-label="Message AI Assistant"
                  className="w-full resize-none bg-transparent text-base leading-[22px] text-black outline-none placeholder:text-grey-400"
                />
              </div>
              <button
                type="submit"
                aria-label="Send message"
                disabled={streaming || draft.trim().length === 0}
                className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-purple-600 text-white disabled:cursor-not-allowed disabled:bg-grey-100 disabled:text-grey-400"
              >
                <SendIcon />
              </button>
            </div>
            <p className="mt-2 text-xs leading-4 text-grey-400">Answers are based on your Document Library. For live system data, use the relevant external system.</p>
          </form>
        </section>

        {inspector ? (
          <section aria-label="Document Search Accuracy Inspector" className="flex min-h-[640px] flex-col overflow-hidden rounded-[12px] border border-grey-100 bg-white shadow-[0_1px_2px_0_#1212120d] xl:col-span-5">
            <header className="flex flex-col gap-2.5 border-b border-grey-100 px-5 py-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold">Document Search Accuracy</h2>
                  {hits && hits.length > 0 ? <span className="rounded-full bg-grey-100 px-2 py-0.5 text-xs font-bold">{hits.length}</span> : null}
                </div>
                <p className="text-xs text-grey-500">Direct hybrid search + rerank results (`GET /documents/search`)</p>
              </div>
              {query.trim() ? (
                <button type="button" onClick={() => void send(query)} disabled={streaming || !signedIn} className="h-8 w-fit rounded-[8px] border border-purple-200 px-3 text-sm font-bold text-purple-700">Ask Agent</button>
              ) : null}
              <div className="flex h-10 items-center gap-2 rounded-[8px] border border-grey-200 px-3">
                <SearchIcon />
                <input
                  type="search"
                  value={query}
                  aria-label="Test document search query"
                  placeholder="Test search query (auto-syncs with chat questions)…"
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-grey-400"
                />
              </div>
            </header>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {!query.trim() ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 py-12 text-center">
                  <FileText className="size-10 text-grey-200" aria-hidden />
                  <p className="max-w-[320px] text-sm text-grey-500">Ask a question in the chat or type a query above to inspect ranked documents, scores, and top retrieved passages.</p>
                </div>
              ) : searching ? (
                <p className="py-12 text-center text-sm text-grey-400">Searching documents by meaning…</p>
              ) : searchError ? (
                <p className="rounded-[8px] border border-error-200 bg-error-100 p-3 text-sm text-error-600">Couldn’t search documents: {searchError}</p>
              ) : hits && hits.length === 0 ? (
                <p className="py-12 text-center text-sm text-grey-400">No matching documents returned for “{query.trim()}”.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {(hits ?? []).map((hit, index) => (
                    <article key={hit.document_id} className={`flex flex-col gap-2 rounded-[8px] border p-3 ${documentId !== ALL && hit.document_id === documentId ? "border-purple-400 bg-purple-100/30" : "border-grey-100"}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold">#{index + 1} {hit.name}</p>
                          <p className="text-[11px] text-grey-500">{hit.latest_version?.filename} · {hit.category_label}{hit.owner ? ` · ${hit.owner}` : ""}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {hit.score != null ? <span className="rounded-[4px] border border-grey-200 px-1.5 py-0.5 text-[11px]">Score: {hit.score.toFixed(3)}</span> : null}
                          <button type="button" onClick={() => openDocument(hit.document_id)} className="text-sm font-bold text-purple-600">View</button>
                        </div>
                      </div>
                      {(hit.snippets ?? []).slice(0, 2).map((snippet) => (
                        <p key={snippet.text.slice(0, 40)} className="border-l-2 border-purple-300 bg-grey-25 px-2.5 py-1.5 text-xs text-grey-700">
                          {[snippet.heading, snippet.page_start ? `p. ${snippet.page_start}` : ""].filter(Boolean).join(" · ")}
                          {snippet.heading || snippet.page_start ? " — " : ""}
                          {snippet.text}
                        </p>
                      ))}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-4 shrink-0" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-5" aria-hidden>
      <path d="M12 19V5" />
      <path d="m6 11 6-6 6 6" />
    </svg>
  );
}
