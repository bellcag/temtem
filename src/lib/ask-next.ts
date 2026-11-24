import knowledge from "@/lib/ask-next-knowledge.json" with { type: "json" };
import { DOCUMENTS } from "@/lib/tenancy-data";
import { DOC_SHAPES, FAQ_SHAPES, hasCites, mapText, plainBlocks, ROW_SHAPES, shiftCites, shortDocument, stripCites, type AskBlock, type AskLayout, type AskShape } from "@/lib/ask-next-layouts";

export type { AskBlock, AskLayout } from "@/lib/ask-next-layouts";
export { CITE_MARK, shortDocument, stripCites } from "@/lib/ask-next-layouts";

export type AskSource = {
  id: string;
  name: string;
  version: string;
  page: string;
  clause: string;
  passage: string;
};

export type AskClarify = {
  index: number;
  total: number;
  field: string;
  prompt: string;
  options: string[];
  question?: string;
  skipped?: string[];
};

export type AskReply = {
  kind: "answer" | "cannot" | "conflict" | "offtopic" | "notfound" | "clarify";
  text: string;
  sources?: AskSource[];
  contextLabel?: string;
  contextTitle?: string;
  clarify?: AskClarify;
  layout?: AskLayout;
  blocks?: AskBlock[];
  followUps?: string[];
};

type Row = {
  id: string;
  kind: string;
  document: string;
  docType: string;
  question?: string;
  text: string;
  owner: string;
  recon: boolean;
};

const ROWS = [...(knowledge.faq as Row[]), ...(knowledge.ptw as Row[])];

const STOP = new Set("a an the of for to and or in on with is are do does i we my our what how when where which who whom about from by at be it this that".split(" "));

export const ESCALATE = "We couldn’t find a clear answer in the documents. Your project officer will be happy to help with this one.";
const NOT_FOUND_OFFICER = "Nothing in the Document Library or the permit requirements matches this yet. If a document is missing or out of date, updating it will help the next reply.";
const OFF_TOPIC = "That sits outside permits, renovation rules, and tenancy documents. Ask about a permit, a fit-out rule, or a document in the library.";

const CLARIFY_STEPS: AskClarify[] = [
  { index: 0, total: 2, field: "terminal", prompt: "Which terminal is this for?", options: ["T1", "T2", "T3", "T4"] },
  { index: 1, total: 2, field: "tenancy type", prompt: "What type of tenancy is it?", options: ["F&B", "Retail", "Service"] },
];

function tokens(value: string) {
  return value
    .toLowerCase()
    .replace(/\bfit[\s-]+out\b/g, "fitout")
    .split(/[^a-z0-9&]+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
}

function libraryId(document: string) {
  const name = document.toLowerCase();
  if (name.includes("hoarding")) return "doc-hoarding";
  if (name.includes("joint site")) return "doc-jsi";
  if (name.includes("fire") || name.includes("sprinkler") || name.includes("patroller")) return "doc-fire";
  if (name.includes("single line") || name.includes("lighting") || name.includes("power") || name.includes("electrical")) return "doc-elec";
  if (name.includes("shopfront") || name.includes("architectural") || name.includes("signage")) return "doc-design";
  if (name.includes("faq")) return "doc-renovation";
  return "doc-renovation";
}

/** `id` is `<library doc>#<row>`, so two rows from one PDF stay two sources. The preview opens the part before `#`. */
function sourceFor(row: Row, passage = row.text): AskSource {
  const doc = DOCUMENTS.find((item) => item.id === libraryId(row.document)) ?? DOCUMENTS[0];
  return {
    id: `${doc.id}#${row.id}`,
    name: row.kind === "faq" ? "Tenant Portal FAQ" : row.document,
    version: row.kind === "faq" ? "Reconciliation draft" : doc.version,
    page: row.docType || doc.type,
    clause: row.question || "Requirement",
    passage,
  };
}

function scoreRow(queryTokens: string[], row: Row) {
  const hay = tokens(`${row.question ?? ""} ${row.document} ${row.text}`);
  const set = new Set(hay);
  const hit = queryTokens.filter((word) => set.has(word)).length;
  const questionTokens = tokens(row.question ?? "");
  const questionHit = queryTokens.filter((word) => questionTokens.includes(word)).length;
  const documentHit = queryTokens.filter((word) => tokens(row.document).includes(word)).length;
  return hit + questionHit * 2 + documentHit * 3;
}

function needsClarify(query: string, context?: string) {
  if (context) return false;
  if (/\bT[1-4]\b|unit\s*[a-z0-9-]+/i.test(query)) return false;
  return /hoarding|which permit|what permit|fit-out|fit out/.test(query.toLowerCase());
}

function best(query: string) {
  const queryTokens = tokens(query);
  let top: { row: Row; score: number } | null = null;
  for (const row of ROWS) {
    const score = scoreRow(queryTokens, row);
    if (!top || score > top.score || (score === top.score && row.text.length < top.row.text.length)) top = { row, score };
  }
  return top;
}

const ASK_WORDS = new Set("must include includes need needs required require requirements checklist submit say says have should".split(" "));

function cleanRequirement(text: string) {
  const confirm = /^\[TO CONFIRM[^\]]*\]\s*/i.test(text);
  const body = text.replace(/^\[[^\]]*\]\s*/, "");
  return `${body.charAt(0).toUpperCase()}${body.slice(1)}${confirm ? " (to confirm)" : ""}`;
}

/** A permit question that names the document but no single check gets the whole document as a checklist. */
function asksWholeDocument(query: string, row: Row) {
  if (row.kind !== "ptw" || ROW_SHAPES[row.id]) return false;
  const words = tokens(query).filter((word) => !ASK_WORDS.has(word));
  const doc = new Set(tokens(row.document));
  const text = new Set(tokens(row.text));
  const specific = words.filter((word) => !doc.has(word) && text.has(word)).length;
  return words.some((word) => doc.has(word)) && specific <= 1;
}

function followUpsFor(row: Row, shape: AskShape, whole: boolean) {
  if (shape.followUps) return shape.followUps.slice(0, 3);
  if (row.kind === "ptw") {
    const siblings = [...new Set(ROWS.filter((item) => item.kind === "ptw" && item.docType === row.docType && item.document !== row.document).map((item) => item.document))];
    const asks = siblings.slice(0, 2).map((document) => `What must the ${shortDocument(document)} include?`);
    if (!whole) asks.unshift(`What must the ${shortDocument(row.document)} include?`);
    return asks.slice(0, 3);
  }
  return ROWS.filter((item) => item.kind === "faq" && item.docType === row.docType && item.id !== row.id)
    .slice(0, 2)
    .map((item) => item.question ?? "");
}

function cited(shape: AskShape, main: AskSource, followUps: string[]) {
  const also = (shape.also ?? []).flatMap((id) => {
    const row = ROWS.find((item) => item.id === id);
    return row ? [sourceFor(row)] : [];
  });
  return {
    shape: hasCites(shape) ? shape : { ...shape, lead: `${shape.lead} [[0]]` },
    sources: [main, ...also],
    followUps,
  };
}

function shapeRow(query: string, row: Row): { shape: AskShape; sources: AskSource[]; followUps: string[] } {
  const built = shapeRowRaw(query, row);
  return cited(built.shape, built.source, built.followUps);
}

function shapeRowRaw(query: string, row: Row): { shape: AskShape; source: AskSource; followUps: string[] } {
  if (row.kind === "faq") {
    const shape = FAQ_SHAPES[row.id] ?? { layout: "fact", lead: row.text, blocks: [] };
    return { shape, source: sourceFor(row), followUps: followUpsFor(row, shape, false) };
  }
  const docRows = ROWS.filter((item) => item.kind === "ptw" && item.document === row.document);
  const name = shortDocument(row.document);
  if (asksWholeDocument(query, row)) {
    const shape: AskShape = DOC_SHAPES[row.document] ?? {
      layout: "checklist",
      lead: docRows.length > 1 ? `The ${name} is checked against ${docRows.length} requirements.` : `The ${name} has one requirement.`,
      blocks: [{ type: "list", items: docRows.map((item) => cleanRequirement(item.text)) }],
    };
    const source = sourceFor({ ...row, question: `All ${docRows.length} checks` }, docRows.map((item) => cleanRequirement(item.text)).join("\n"));
    return { shape, source, followUps: followUpsFor(row, shape, true) };
  }
  const shape: AskShape = ROW_SHAPES[row.id] ?? {
    layout: "fact",
    lead: cleanRequirement(row.text).replace(/([^.!?)])$/, "$1."),
    blocks: docRows.length > 1 ? [{ type: "note", text: `One of ${docRows.length} checks for the ${name}.` }] : [],
  };
  return { shape, source: sourceFor(row), followUps: followUpsFor(row, shape, false) };
}

/** Two clauses that each match a different topic get one section per topic. */
function combinedMatch(query: string) {
  const queryTokens = tokens(query);
  const whole = best(query);
  if (whole?.row.question) {
    const questionTokens = tokens(whole.row.question);
    const cover = queryTokens.filter((word) => questionTokens.includes(word)).length / Math.max(queryTokens.length, 1);
    if (cover >= 0.7) return null;
  }
  const parts = query.split(/\s*(?:[,;?]|\band\b|\balso\b)\s*/i).filter((part) => tokens(part).length >= 2);
  if (parts.length < 2) return null;
  const picks: { row: Row; part: string }[] = [];
  for (const part of parts) {
    const match = best(part);
    if (!match || match.score < 4 || match.row.recon) continue;
    const same = picks.some((pick) => pick.row.id === match.row.id || (pick.row.kind === "ptw" && pick.row.document === match.row.document));
    if (!same) picks.push({ row: match.row, part });
  }
  return picks.length >= 2 ? picks.slice(0, 2) : null;
}

export function clarifyStep(index: number): AskClarify {
  return CLARIFY_STEPS[Math.min(index, CLARIFY_STEPS.length - 1)];
}

function formatScope(context: string) {
  return context.replace(/ · /g, ", ");
}

/** `skipped` is set once the clarification questions have run, even when nothing was skipped. */
function scopeBanner(context?: string, skipped?: string[]): { title: string; body: string } | undefined {
  if (!skipped && !context) return undefined;
  if (!context) {
    return {
      title: "This Is the General Rule",
      body: "The terminal and tenancy type were skipped, so this covers every location. Share them anytime and we’ll tailor the answer to your unit.",
    };
  }
  const scope = formatScope(context);
  if (skipped?.length) {
    const miss = skipped.join(" and ");
    return {
      title: `This Answer Is for ${scope} Only`,
      body: `${miss.charAt(0).toUpperCase()}${miss.slice(1)} ${skipped.length > 1 ? "were" : "was"} skipped, so some rules may differ for your unit. Share ${skipped.length > 1 ? "them" : "it"} anytime for a more tailored answer.`,
    };
  }
  return {
    title: `This Answer Is for ${scope} Only`,
    body: "This is based on the terminal and tenancy type you chose, so it may differ from the general rule. Let us know if you meant a different one.",
  };
}

function scopeFields(context?: string, skipped?: string[]) {
  const banner = scopeBanner(context, skipped);
  return banner ? { contextTitle: banner.title, contextLabel: banner.body } : {};
}

export function answerAsk(query: string, officer: boolean, context?: string, skipped?: string[]): AskReply {
  const q = query.toLowerCase();
  if (/weather|salary|payroll|lunch menu|joke|who won|football/.test(q)) {
    return { kind: "offtopic", text: OFF_TOPIC };
  }
  if (!skipped && needsClarify(query, context)) {
    return {
      kind: "clarify",
      text: "To point you to the right requirements, could you share a little more about your unit?",
      clarify: clarifyStep(0),
    };
  }
  const pair = combinedMatch(query);
  if (pair) {
    let offset = 0;
    const built = pair.map((pick) => {
      const item = { ...shapeRow(pick.part, pick.row), row: pick.row, offset };
      offset += item.sources.length;
      return item;
    });
    return {
      kind: "answer",
      layout: "combined",
      text: "Your question has two parts, so here is an answer for each.",
      blocks: built.map((item) => ({
        type: "section",
        title: item.row.question ?? shortDocument(item.row.document),
        blocks: mapText([{ type: "text", text: item.shape.lead }, ...item.shape.blocks], (value) => shiftCites(value, item.offset)),
        source: item.offset,
      })),
      sources: built.flatMap((item) => item.sources),
      followUps: [...new Set(built.flatMap((item) => item.followUps.slice(0, 2)))]
        .filter((ask) => !built.some((item) => item.row.question === ask))
        .slice(0, 3),
      ...scopeFields(context, skipped),
    };
  }
  const match = best(query);
  if (!match || match.score < 3) {
    return {
      kind: "notfound",
      text: officer ? NOT_FOUND_OFFICER : ESCALATE,
    };
  }
  const { row } = match;
  const scoped = scopeFields(context, skipped);
  if (row.recon) {
    const note = row.text.split("RECONCILIATION REQUIRED")[1]?.replace(/^[\s—-]+/, "").trim();
    const sources = [sourceFor(row, row.text)];
    if (note) {
      sources.push(sourceFor({ ...row, id: `${row.id}-note`, question: "Reconciliation required" }, note));
    }
    if (!officer) return { kind: "conflict", text: ESCALATE, ...scoped };
    return {
      kind: "conflict",
      text: "These documents give different answers, so we haven’t picked one. Please reconcile them in the Document Library, or download a debug log to share with the team.",
      sources,
      ...scoped,
    };
  }
  const { shape, sources, followUps } = shapeRow(query, row);
  return {
    kind: "answer",
    layout: shape.layout,
    text: shape.lead,
    blocks: shape.blocks,
    sources,
    followUps,
    ...scoped,
  };
}

/** Lead line plus every block, for copy and the debug log. */
export function replyPlain(reply: Pick<AskReply, "text" | "blocks">) {
  return [stripCites(reply.text), ...plainBlocks(reply.blocks)].join("\n");
}

export const REPORT_REASONS = ["Wrong answer", "Documents disagree", "Wrong or missing source", "Out of date"] as const;

export type AskReport = { reasons: string[]; flagged: string[]; note: string };

export function debugMarkdown(
  question: string,
  reply: Pick<AskReply, "text" | "kind" | "sources" | "contextLabel" | "contextTitle" | "blocks" | "layout">,
  report?: AskReport,
) {
  const sources = (reply.sources ?? [])
    .map((source, index) => `${index + 1}. ${source.name} — ${source.clause}${report?.flagged.includes(source.id) ? " (flagged)" : ""}\n\n${source.passage}`)
    .join("\n\n");
  const flagged = (reply.sources ?? []).filter((source) => report?.flagged.includes(source.id)).map((source) => `- ${source.name} — ${source.clause}`);
  return [
    "# Ask TeMPo AI debug log",
    "",
    ...(report
      ? [
          "## Report",
          `Reasons: ${report.reasons.join(", ") || "None"}`,
          "",
          "Flagged sources:",
          ...(flagged.length ? flagged : ["None"]),
          "",
          `Note: ${report.note.trim() || "None"}`,
          "",
        ]
      : []),
    "## Question",
    question || "(none)",
    "",
    "## Answer",
    replyPlain(reply),
    "",
    "## Kind",
    reply.layout ? `${reply.kind} · ${reply.layout}` : reply.kind,
    "",
    "## Context",
    reply.contextTitle ? `${reply.contextTitle} — ${reply.contextLabel ?? ""}`.trim() : reply.contextLabel || "None",
    "",
    "## Sources",
    sources || "None",
    "",
  ].join("\n");
}

export const NEXT_PROMPTS = [
  { label: "LOI work location", prompt: "What must a Letter of Indemnity say about the work location?" },
  { label: "Noisy works", prompt: "When are noisy works allowed?" },
  { label: "Hoarding", prompt: "What hoarding do I need for the fit-out?" },
  { label: "Approval time", prompt: "How long do approvals take?" },
];
