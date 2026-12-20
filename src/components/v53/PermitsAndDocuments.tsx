import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { SamplesModal } from "@/pages/WorksV28Screener";
import { cn } from "@/lib/utils";
import { v37DocumentScreen } from "@/lib/process-v28-document-row";
import { V53_PACK_NAME } from "@/lib/process-v28-screener";
import type { V26ChecklistDoc } from "@/lib/process-v26-works";
import { v53DocPermit, type V53Doc } from "@/lib/process-v53-documents";
import sampleIcon from "@/assets/figma/documents-sample.svg";

function sampleRow(doc: V53Doc): V26ChecklistDoc {
  return {
    permitName: V53_PACK_NAME,
    doc: { name: doc.name, need: doc.group === "maybe" ? "rr-if-applies" : "required", supplier: "contractor", sources: [] },
    need: doc.group === "maybe" ? "If applicable" : "Required",
    who: doc.because,
  };
}

function DocumentRow({
  doc,
  open,
  onToggle,
  onSamples,
}: {
  doc: V53Doc;
  open: boolean;
  onToggle: () => void;
  onSamples: () => void;
}) {
  const screen = open ? v37DocumentScreen(doc.name) : null;
  return (
    <li className="border-t border-grey-100 first:border-t-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full min-w-0 items-center gap-3 py-3 text-left focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-[18px] font-bold text-black">{doc.name}</span>
          {doc.group === "answers" ? (
            <span className="mt-1 block text-xs leading-4 text-grey-600">Because: {doc.because}</span>
          ) : doc.group === "maybe" ? (
            <span className="mt-1 block text-xs leading-4 text-grey-600">
              <span className="font-bold">May be needed:</span> {doc.because}
            </span>
          ) : null}
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-grey-600", open && "rotate-180")} aria-hidden />
      </button>
      {screen ? (
        <div className="mb-3 flex flex-col gap-3 rounded-[var(--radius-md)] bg-grey-50 px-4 py-4">
          <div>
            <p className="text-xs leading-4 font-bold text-grey-600">Requirements</p>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">
              {screen.requirements.map((line) => (
                <li key={line} className="text-sm leading-5 text-black">
                  {line}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs leading-4 text-grey-600">Formats: {screen.formats}</p>
          </div>
          <button
            type="button"
            onClick={onSamples}
            className="inline-flex w-fit items-center gap-1.5 text-sm leading-[18px] font-bold text-purple-600 hover:text-purple-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
          >
            <img src={sampleIcon} alt="" width={20} height={20} />
            View Good and Bad Samples
          </button>
        </div>
      ) : null}
    </li>
  );
}

function docCount(rows: V53Doc[]) {
  const maybe = rows.filter((doc) => doc.group === "maybe").length;
  const needed = rows.length - maybe;
  return [
    needed > 0 ? `${needed} ${needed === 1 ? "document" : "documents"}` : "",
    maybe > 0 ? `${maybe} may be needed` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Documents every permit shares, then each permit with its own documents. A document opens to its requirements and samples. */
export function V53PermitsAndDocuments({ permits, docs }: { permits: string[]; docs: V53Doc[] }) {
  const [open, setOpen] = useState("");
  const [samples, setSamples] = useState<V53Doc | null>(null);
  const shared = docs.filter((doc) => doc.group === "always");
  const byPermit = permits.map((permit) => ({
    permit,
    rows: docs.filter((doc) => doc.group !== "always" && v53DocPermit(doc, permits) === permit),
  }));
  const withDocs = byPermit.filter((group) => group.rows.length > 0);
  const sharedOnly = byPermit.filter((group) => group.rows.length === 0).map((group) => group.permit);
  const sections = [
    ...(shared.length > 0
      ? [{ id: "shared", title: "Every permit", note: "Each permit in this submission uses these.", rows: shared }]
      : []),
    ...withDocs.map((group) => ({ id: group.permit, title: group.permit, note: "", rows: group.rows })),
  ];

  const list = (rows: V53Doc[]) => (
    <ul className="mt-3 flex flex-col rounded-[var(--radius-sm)] border border-grey-100 px-4">
      {rows.map((doc) => (
        <DocumentRow
          key={doc.name}
          doc={doc}
          open={open === doc.name}
          onToggle={() => setOpen(open === doc.name ? "" : doc.name)}
          onSamples={() => setSamples(doc)}
        />
      ))}
    </ul>
  );

  return (
    <div id="v53-documents" className="flex scroll-mt-6 flex-col gap-6 px-5 py-4 tablet:px-8">
      <p className="text-sm leading-[18px] text-grey-600">
        Each document is listed once, under the permit it's for. Open a document to see what it must show.
      </p>
      {sections.map((section) => (
        <section key={section.id}>
          <div className="flex items-baseline justify-between gap-4">
            <h4 className="text-sm leading-[18px] font-bold text-black">{section.title}</h4>
            <span className="shrink-0 text-sm leading-[18px] tabular-nums text-grey-600">{docCount(section.rows)}</span>
          </div>
          {section.note ? <p className="mt-1 text-xs leading-4 text-grey-600">{section.note}</p> : null}
          {list(section.rows)}
        </section>
      ))}
      {sharedOnly.length > 0 ? (
        <section>
          <h4 className="text-sm leading-[18px] font-bold text-black">No extra documents</h4>
          <p className="mt-1 text-xs leading-4 text-grey-600">These permits only need the documents every permit uses.</p>
          <ul className="mt-3 flex flex-col rounded-[var(--radius-sm)] border border-grey-100 px-4">
            {sharedOnly.map((permit) => (
              <li key={permit} className="border-t border-grey-100 py-3 text-sm leading-[18px] text-black first:border-t-0">
                {permit}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <p className="text-xs leading-4 text-grey-500">
        Draft grouping: each document sits under the permit that the same answer turns on. To be confirmed with Mistral.
      </p>
      {samples ? <SamplesModal doc={sampleRow(samples)} onClose={() => setSamples(null)} /> : null}
    </div>
  );
}
