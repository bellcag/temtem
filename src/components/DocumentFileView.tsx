import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Ellipsis, Minus, Plus } from "lucide-react";
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { cn } from "@/lib/utils";
import type { DocItem } from "@/lib/tenancy-data";
import arrowIcon from "@/assets/figma/chevron-right.svg";
import caretIcon from "@/assets/figma/caret-down.svg";
import closeIcon from "@/assets/figma/x-close.svg";
import downloadIcon from "@/assets/figma/download.svg";
import externalIcon from "@/assets/figma/external-link.svg";
import linkIcon from "@/assets/figma/link.svg";
import searchIcon from "@/assets/figma/search.svg";
import sidebarIcon from "@/assets/figma/sidebar-toggle.svg";

GlobalWorkerOptions.workerSrc = workerUrl;

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const BOX =
  "grid size-9 shrink-0 place-items-center rounded-[var(--radius-md)] border border-grey-200 bg-white text-grey-700 hover:bg-grey-50 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] disabled:cursor-default disabled:text-grey-300";

const PLAIN =
  "grid size-6 shrink-0 place-items-center text-grey-700 hover:text-black focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] disabled:cursor-default disabled:text-grey-300";

function Glyph({ src, className }: { src: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block size-5 bg-current", className)}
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

function effectiveDate(iso: string) {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function MetaLine({ parts }: { parts: string[] }) {
  return (
    <p className="flex min-w-0 flex-wrap items-center gap-1 text-sm leading-[18px] text-grey-600">
      {parts.map((part, index) => (
        <span key={`${part}-${index}`} className="contents">
          {index > 0 ? <span aria-hidden>·</span> : null}
          <span>{part}</span>
        </span>
      ))}
    </p>
  );
}

export function DocumentFileView({ doc, src }: { doc: DocItem; src: string }) {
  const listId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const pdfRef = useRef<PDFDocumentProxy | null>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const renderTask = useRef<{ cancel: () => void } | null>(null);
  const renderGeneration = useRef(0);
  const sheetRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textRef = useRef<string[]>([]);
  const [pageCount, setPageCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pageDraft, setPageDraft] = useState("1");
  const [zoom, setZoom] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [sidebar, setSidebar] = useState(true);
  const [thumbs, setThumbs] = useState<string[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchNote, setSearchNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    setThumbs([]);
    setPage(1);
    setPageDraft("1");
    setQuery("");
    setSearchNote(null);
    const loading = getDocument({ url: src });
    loading.promise
      .then(async (pdf) => {
        if (cancelled) {
          await pdf.cleanup();
          return;
        }
        await pdfRef.current?.cleanup();
        pdfRef.current = pdf;
        setPageCount(pdf.numPages);
        const previews: string[] = [];
        const text: string[] = [];
        for (let index = 1; index <= pdf.numPages; index += 1) {
          const sheet = await pdf.getPage(index);
          const viewport = sheet.getViewport({ scale: 0.35 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const context = canvas.getContext("2d");
          if (context) {
            await sheet.render({ canvas, canvasContext: context, viewport }).promise;
            previews.push(canvas.toDataURL());
          }
          const content = await sheet.getTextContent();
          text.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" "));
        }
        if (cancelled) return;
        setThumbs(previews);
        textRef.current = text;
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      loading.destroy();
    };
  }, [src]);

  useEffect(() => {
    return () => {
      void pdfRef.current?.cleanup();
      pdfRef.current = null;
    };
  }, []);

  useEffect(() => {
    const pdf = pdfRef.current;
    const stage = stageRef.current;
    if (!pdf || !stage || pageCount === 0) return;
    const mine = ++renderGeneration.current;
    let queued = false;
    let drawing = false;
    const draw = async () => {
      if (renderGeneration.current !== mine) return;
      if (drawing) {
        queued = true;
        return;
      }
      drawing = true;
      renderTask.current?.cancel();
      const width = Math.max(240, stage.clientWidth);
      for (let index = 1; index <= pdf.numPages; index += 1) {
        if (renderGeneration.current !== mine) break;
        const sheet = await pdf.getPage(index);
        if (renderGeneration.current !== mine) break;
        const base = sheet.getViewport({ scale: 1 });
        const viewport = sheet.getViewport({ scale: (width / base.width) * zoom });
        const canvas = canvasRefs.current[index - 1];
        const context = canvas?.getContext("2d");
        if (!canvas || !context) continue;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const task = sheet.render({ canvas, canvasContext: context, viewport });
        renderTask.current = task;
        try {
          await task.promise;
        } catch {
          /* A newer draw cancelled this one. */
        }
      }
      drawing = false;
      if (queued && renderGeneration.current === mine) {
        queued = false;
        void draw();
      }
    };
    void draw();
    const observer = new ResizeObserver(() => {
      void draw();
    });
    observer.observe(stage);
    return () => {
      renderGeneration.current += 1;
      renderTask.current?.cancel();
      observer.disconnect();
    };
  }, [pageCount, zoom, sidebar, thumbs]);

  useEffect(() => {
    const root = stageRef.current?.closest("main") ?? null;
    const nodes = sheetRefs.current.filter((node): node is HTMLDivElement => Boolean(node));
    if (nodes.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const next = Number((visible?.target as HTMLElement | undefined)?.dataset.page);
        if (!next) return;
        setPage(next);
        setPageDraft(String(next));
      },
      { root, threshold: 0.6 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [pageCount, thumbs]);

  const showPage = (next: number) => {
    const pageNo = Math.min(pageCount, Math.max(1, next));
    setPage(pageNo);
    setPageDraft(String(pageNo));
    sheetRefs.current[pageNo - 1]?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const find = (value: string) => {
    setQuery(value);
    const needle = value.trim().toLowerCase();
    if (!needle) {
      setSearchNote(null);
      return;
    }
    const hit = textRef.current.findIndex((row) => row.toLowerCase().includes(needle));
    if (hit === -1) {
      setSearchNote("No matches");
      return;
    }
    setSearchNote(null);
    showPage(hit + 1);
  };

  const stepZoom = (dir: 1 | -1) => {
    const index = ZOOMS.findIndex((row) => row >= zoom - 0.01);
    const next = ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, (index === -1 ? 0 : index) + dir))];
    if (next) setZoom(next);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const meta = [
    doc.type,
    doc.owner,
    doc.phases.join(", "),
    doc.version,
    `effective ${effectiveDate(doc.effective)}`,
  ];

  return (
    <div className="-mx-4 flex min-h-full flex-col bg-white tablet:-mx-8">
      <header className="border-b border-grey-200 bg-white px-5 pt-8 pb-4 tablet:px-8">
        <div className="flex items-end gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Link
              to="/documents"
              className="inline-flex w-fit items-center gap-2 text-base leading-5 font-bold text-purple-600 hover:text-purple-700"
            >
              <Glyph src={arrowIcon} className="size-5 rotate-180" />
              Back
            </Link>
            <div className="flex min-w-0 items-center gap-4">
              <h1 className="min-w-0 text-lg leading-[22px] font-bold text-black tablet:text-[28px] tablet:leading-9">
                {doc.name}
              </h1>
              {doc.status ? (
                <span
                  className={cn(
                    "inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-sm leading-[18px] font-bold",
                    doc.status === "New"
                      ? "bg-success-200 text-success-600"
                      : "bg-purple-100 text-purple-700",
                  )}
                >
                  {doc.status}
                </span>
              ) : null}
            </div>
            <MetaLine parts={meta} />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a href={src} download className={BOX} aria-label={`Download ${doc.name}`}>
              <Glyph src={downloadIcon} />
            </a>
            <button type="button" className={BOX} aria-label={copied ? "Link copied" : "Copy link"} onClick={copyLink}>
              <Glyph src={linkIcon} />
            </button>
            <a href={src} target="_blank" rel="noreferrer" className={BOX} aria-label={`Open ${doc.name} in a new tab`}>
              <Glyph src={externalIcon} />
            </a>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-3 border-b border-grey-200 bg-grey-25 px-5 py-4 tablet:flex-row tablet:items-center tablet:justify-between tablet:px-20">
        <div className="flex items-center justify-between gap-3 tablet:justify-start">
          <button
            type="button"
            aria-pressed={sidebar}
            aria-label={sidebar ? "Hide page thumbnails" : "Show page thumbnails"}
            onClick={() => setSidebar((open) => !open)}
            className={cn(BOX, "hidden tablet:grid", sidebar && "bg-grey-50")}
          >
            <Glyph src={sidebarIcon} />
          </button>
          <div className="flex items-center">
            <button type="button" className={PLAIN} aria-label="Previous page" disabled={page <= 1} onClick={() => showPage(page - 1)}>
              <Glyph src={arrowIcon} className="size-4 rotate-180" />
            </button>
            <span className="text-sm leading-[18px] font-bold text-black">Page</span>
            <input
              aria-label="Page number"
              inputMode="numeric"
              value={pageCount === 0 ? "" : pageDraft}
              onChange={(event) => {
                setPageDraft(event.target.value);
                const next = Number(event.target.value);
                if (Number.isFinite(next) && next >= 1 && next <= pageCount) showPage(next);
              }}
              className="mx-2 size-9 rounded-[var(--radius-md)] border border-grey-200 bg-white text-center text-sm leading-[18px] text-black"
            />
            <span className="text-sm leading-[18px] font-bold text-black">of {pageCount || "–"}</span>
            <button type="button" className={cn(PLAIN, "ml-1")} aria-label="Next page" disabled={page >= pageCount} onClick={() => showPage(page + 1)}>
              <Glyph src={arrowIcon} className="size-4" />
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 tablet:justify-end">
          <div className="flex items-center gap-1">
            <button type="button" className={PLAIN} aria-label="Zoom out" disabled={zoom <= ZOOMS[0]} onClick={() => stepZoom(-1)}>
              <Minus className="size-5" aria-hidden />
            </button>
            <div className="relative">
              <button
                type="button"
                aria-expanded={zoomOpen}
                aria-controls={listId}
                onClick={() => {
                  setZoomOpen((open) => !open);
                  setMoreOpen(false);
                }}
                className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-md)] border border-grey-200 bg-white px-3 text-sm leading-[18px] text-black hover:bg-grey-50"
              >
                {Math.round(zoom * 100)}%
                <Glyph src={caretIcon} className="size-4" />
              </button>
              {zoomOpen ? (
                <ul id={listId} className="absolute left-0 z-20 mt-1 w-24 overflow-hidden rounded-[var(--radius-md)] border border-grey-200 bg-white py-1 shadow-[var(--shadow-light-bg)]">
                  {ZOOMS.map((value) => (
                    <li key={value}>
                      <button
                        type="button"
                        onClick={() => {
                          setZoom(value);
                          setZoomOpen(false);
                        }}
                        className={cn(
                          "w-full px-3 py-1.5 text-left text-sm leading-[18px] hover:bg-grey-50",
                          value === zoom && "font-bold text-purple-600",
                        )}
                      >
                        {Math.round(value * 100)}%
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <button type="button" className={PLAIN} aria-label="Zoom in" disabled={zoom >= ZOOMS[ZOOMS.length - 1]} onClick={() => stepZoom(1)}>
              <Plus className="size-5" aria-hidden />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={searchOpen}
              aria-label="Search in document"
              onClick={() => setSearchOpen((open) => !open)}
              className={cn(BOX, searchOpen && "bg-grey-50")}
            >
              <Glyph src={searchIcon} />
            </button>
            <div className="relative">
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-label="More document actions"
                onClick={() => {
                  setMoreOpen((open) => !open);
                  setZoomOpen(false);
                }}
                className={BOX}
              >
                <Ellipsis className="size-5" aria-hidden />
              </button>
              {moreOpen ? (
                <ul className="absolute right-0 z-20 mt-1 w-40 overflow-hidden rounded-[var(--radius-md)] border border-grey-200 bg-white py-1 shadow-[var(--shadow-light-bg)]">
                  <li>
                    <a href={src} download className="block px-3 py-2 text-sm leading-[18px] text-black hover:bg-grey-50" onClick={() => setMoreOpen(false)}>
                      Download
                    </a>
                  </li>
                </ul>
              ) : null}
            </div>
            <Link to="/documents" aria-label="Close document" className={PLAIN}>
              <Glyph src={closeIcon} className="size-4" />
            </Link>
          </div>
        </div>
      </div>
      {searchOpen ? (
        <div className="flex items-center gap-3 border-b border-grey-200 bg-grey-25 px-5 py-2 tablet:px-20">
          <input
            autoFocus
            value={query}
            onChange={(event) => find(event.target.value)}
            placeholder="Search this document"
            className="h-9 min-w-0 flex-1 rounded-[var(--radius-md)] border border-grey-200 bg-white px-3 text-sm leading-[18px] text-black"
          />
          {searchNote ? <p className="text-sm leading-[18px] text-grey-500">{searchNote}</p> : null}
        </div>
      ) : null}

      <div className="flex min-h-[70vh] items-stretch">
        {sidebar ? (
          <aside className="hidden w-[228px] shrink-0 flex-col items-center gap-8 self-stretch overflow-y-auto border-r border-grey-200 bg-grey-50 px-16 py-6 tablet:flex">
            {thumbs.map((thumb, index) => {
              const number = index + 1;
              const on = number === page;
              return (
                <button
                  key={thumb}
                  type="button"
                  aria-current={on ? "page" : undefined}
                  aria-label={`Page ${number}`}
                  onClick={() => showPage(number)}
                  className={cn(
                    "flex w-[124px] flex-col items-center gap-2 rounded-[var(--radius-xl)] px-3 py-4",
                    on ? "bg-grey-100" : "hover:bg-grey-100",
                  )}
                >
                  <img src={thumb} alt="" className="h-[130px] w-[100px] rounded-[var(--radius-md)] bg-white object-cover object-top" />
                  <span className={cn("text-sm leading-[18px] text-grey-700", on ? "font-bold" : "font-normal")}>{number}</span>
                </button>
              );
            })}
          </aside>
        ) : null}
        <div ref={stageRef} className="flex min-w-0 flex-1 flex-col items-center gap-8 overflow-x-auto bg-grey-100 px-5 py-6 tablet:px-20">
          {failed ? (
            <p className="text-sm leading-[18px] text-grey-600">This file could not be opened.</p>
          ) : (
            Array.from({ length: pageCount }, (_, index) => (
              <div
                key={index}
                data-page={index + 1}
                ref={(node) => {
                  sheetRefs.current[index] = node;
                }}
                className="w-full scroll-mt-4"
              >
                <canvas
                  ref={(node) => {
                    canvasRefs.current[index] = node;
                  }}
                  className="mx-auto block max-w-none bg-white"
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
