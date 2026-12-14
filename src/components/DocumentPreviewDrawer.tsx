import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, FileText, X } from "lucide-react";
import knowledge from "@/lib/ask-next-knowledge.json" with { type: "json" };
import { ActionButtonIcon } from "@/components/dls/ActionButton";
import { DOCUMENTS, type DocItem } from "@/lib/tenancy-data";
import { useApp } from "@/lib/app-state";
import { publicUrl } from "@/lib/public-url";
import { cn } from "@/lib/utils";
import xClose from "@/assets/figma/x-close.svg";

type GuideRow = { document: string; docType: string; text: string };

const GUIDE_ROWS = [...(knowledge.faq as GuideRow[]), ...(knowledge.ptw as GuideRow[])];

/** The cited line sits inside its section. The rest of that document stays on the page unmarked. */
function guideAround(passage: string) {
  const hit = GUIDE_ROWS.findIndex((row) => row.text === passage);
  if (hit < 0) return null;
  const document = GUIDE_ROWS[hit].document;
  const rows = GUIDE_ROWS.filter((row) => row.document === document);
  const sections: { title: string; lines: { text: string; marked: boolean }[] }[] = [];
  for (const row of rows) {
    const marked = row.text === passage;
    const last = sections[sections.length - 1];
    if (last?.title === row.docType) last.lines.push({ text: row.text, marked });
    else sections.push({ title: row.docType, lines: [{ text: row.text, marked }] });
  }
  return { document, sections };
}

function pdfSrcFor(doc: DocItem) {
  // Prototype PDFs live in /public/docs/{id}.pdf
  return publicUrl(`/docs/${doc.id}.pdf`);
}

export function DocumentPreviewDrawer({
  docId,
  citation,
  onClose,
  pdfOnly = false,
  dlsClose = false,
}: {
  docId: string | null;
  citation?: { page: string; clause: string; passage: string } | null;
  onClose: () => void;
  /** Chat preview: one action, the file in a new tab. The header X and the backdrop close the drawer. */
  pdfOnly?: boolean;
  /** v50: phone uses the sheet X. Desktop uses the 36px panel close. */
  dlsClose?: boolean;
}) {
  const { trackDoc } = useApp();
  const doc = docId ? DOCUMENTS.find((d) => d.id === docId) : undefined;
  const marked = useRef<HTMLElement>(null);
  const guide = citation ? guideAround(citation.passage) : null;

  useEffect(() => {
    if (!docId) return;
    trackDoc(docId);
  }, [docId, trackDoc]);

  useEffect(() => {
    marked.current?.scrollIntoView({ block: "center" });
  }, [docId, citation?.passage]);

  useEffect(() => {
    if (!docId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [docId, onClose]);

  if (!docId) return null;

  const pdfSrc = doc ? pdfSrcFor(doc) : null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close document preview"
        className="absolute inset-0 bg-[rgba(18,18,18,0.4)]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="doc-preview-title"
        className="relative flex h-full w-full max-w-xl flex-col border-l border-grey-100 bg-white shadow-[var(--shadow-light-bg)] desktop:max-w-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-grey-75 px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-purple-600" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-grey-500">
                PDF preview
              </p>
              <h2
                id="doc-preview-title"
                className="mt-1 text-base font-bold text-black"
              >
                {doc?.name ?? "Document not found"}
              </h2>
              {doc && (
                <p className="mt-1 text-xs text-grey-500">
                  {doc.type} · v{doc.version} · {doc.owner}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={cn(
              dlsClose
                ? "grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] text-black hover:bg-grey-50 active:bg-grey-100 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] desktop:size-9 desktop:border desktop:border-grey-300 desktop:bg-white desktop:text-grey-700"
                : "shrink-0 rounded-[var(--radius-sm)] p-1.5 text-grey-500 hover:bg-grey-50 hover:text-black",
            )}
          >
            {dlsClose ? <ActionButtonIcon src={xClose} className="size-4 desktop:size-5" /> : <X className="h-4 w-4" />}
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col bg-grey-75">
          {doc && citation ? (
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <article className="mx-auto flex min-h-full max-w-[640px] flex-col bg-white px-8 py-10 text-black shadow-[0_1px_2px_0_#1212120d]">
                <p className="text-xs leading-4 text-grey-500">{guide?.document ?? doc.name}</p>
                {guide ? (
                  guide.sections.map((section) => (
                    <section key={section.title} className="mt-6">
                      <h3 className="text-base leading-5 font-bold">{section.title}</h3>
                      <div className="mt-3 flex flex-col gap-3">
                        {section.lines.map((line) => (
                          <p key={line.text} className="text-sm leading-6 text-black">
                            {line.marked ? (
                              <mark ref={marked} className="bg-purple-200 px-0.5 text-black">{line.text}</mark>
                            ) : (
                              line.text
                            )}
                          </p>
                        ))}
                      </div>
                    </section>
                  ))
                ) : (
                  <>
                    <h3 className="mt-6 text-base leading-5 font-bold">{citation.page}</h3>
                    <p className="mt-4 text-sm leading-5 font-bold">{citation.clause}</p>
                    <p className="mt-2 text-sm leading-6">
                      <mark ref={marked} className="bg-purple-200 px-0.5 text-black">{citation.passage}</mark>
                    </p>
                  </>
                )}
              </article>
            </div>
          ) : doc && pdfSrc ? (
            <iframe
              key={doc.id}
              title={`PDF preview — ${doc.name}`}
              src={`${pdfSrc}#view=FitH`}
              className="h-full w-full flex-1 border-0 bg-grey-100"
            />
          ) : (
            <div className="flex flex-1 items-center justify-center p-6 text-sm text-grey-500">
              This document is not in the library.
            </div>
          )}
        </div>

        <footer className="flex flex-col gap-2 border-t border-grey-75 bg-white p-4">
          {doc && (
            <>
              {pdfOnly ? (
                <a
                  href={pdfSrcFor(doc)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-purple-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-purple-700 active:bg-purple-800"
                >
                  Open PDF
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
              <div className="flex flex-col gap-2 tablet:flex-row">
                <Link
                  to={`/documents/${doc.id}`}
                  onClick={onClose}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-purple-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-purple-700"
                >
                  View in full page
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={pdfSrcFor(doc)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-grey-200 bg-white px-4 py-2.5 text-sm font-bold text-grey-700 hover:border-purple-300 hover:text-purple-700"
                >
                  Open PDF
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              )}
            </>
          )}
          {pdfOnly ? null : (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center rounded-[var(--radius-sm)] border border-grey-200 bg-white px-4 py-2.5 text-sm font-bold text-grey-700 hover:border-purple-300 hover:text-purple-700 tablet:hidden"
          >
            Close
          </button>
          )}
        </footer>
      </aside>
    </div>
  );
}
