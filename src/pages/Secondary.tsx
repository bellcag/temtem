import { Link, useLocation, useParams } from "react-router-dom";
import {
  BmcContactActions,
  bmcContactsFor,
  bmcServiceLabel,
} from "@/components/v31/ContactChip";
import { FileText } from "lucide-react";
import { DocumentFileView } from "@/components/DocumentFileView";
import { DOCUMENTS } from "@/lib/tenancy-data";
import { useApp } from "@/lib/app-state";
import { portalContacts } from "@/lib/portal-contacts";
import { publicUrl } from "@/lib/public-url";
import { useEffect, useMemo, useState } from "react";

export function DocumentsPage() {
  const { unit, role, trackDoc } = useApp();
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    let docs = DOCUMENTS.filter(
      (d) =>
        d.zone.includes("Airside") &&
        d.tenancyType.some((t) => t === "F&B" || t === "Retail"),
    );
    if (role !== "officer") {
      docs = docs.filter(
        (d) =>
          d.terminal.includes(unit.terminal) &&
          d.tenancyType.includes(unit.tenancyType),
      );
    }
    if (q.trim()) {
      const s = q.toLowerCase();
      docs = docs.filter((d) => d.name.toLowerCase().includes(s));
    }
    return docs;
  }, [unit, role, q]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1>Document Library</h1>
      <p className="mt-1 text-grey-500">
        Airside · F&B and Retail — policies, guides and templates.
      </p>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search documents…"
        className="mt-6 w-full max-w-md rounded-[var(--radius-sm)] border border-grey-200 bg-white px-3 py-2 text-sm"
      />
      <ul className="mt-6 divide-y divide-grey-75 overflow-hidden rounded-[var(--radius-2xl)] border border-grey-100 bg-white">
        {list.map((d) => (
          <li key={d.id}>
            <Link
              to={`/documents/${d.id}`}
              onClick={() => trackDoc(d.id)}
              className="flex items-start gap-3 px-5 py-4 hover:bg-grey-50"
            >
              <FileText className="mt-0.5 h-4 w-4 text-purple-600" />
              <div>
                <div className="text-sm font-bold text-black">{d.name}</div>
                <div className="mt-0.5 text-xs text-grey-500">
                  {d.type} · {d.owner} · {d.updatedAt}
                  {d.status ? ` · ${d.status}` : ""}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DocumentDetailPage() {
  const { id } = useParams();
  const { trackDoc } = useApp();
  const doc = DOCUMENTS.find((d) => d.id === id);

  useEffect(() => {
    if (id) trackDoc(id);
  }, [id, trackDoc]);

  if (!doc) {
    return (
      <div className="px-6 py-10">
        <p className="text-grey-500">Document not found.</p>
        <Link to="/documents" className="mt-4 inline-flex text-purple-600">
          Back to library
        </Link>
      </div>
    );
  }

  return <DocumentFileView doc={doc} src={publicUrl(`/docs/${doc.id}.pdf`)} />;
}

export function AppsPage() {
  const apps = [
    { name: "OneCal 3.0", desc: "Permit applications and works submissions." },
    { name: "LMS", desc: "Lease records and sales declarations." },
    { name: "APIC", desc: "Airport Pass applications and renewals." },
    { name: "ACS", desc: "Loading bay and lift bookings." },
    { name: "TOPAZ", desc: "Recurring servicing and COF submissions." },
    { name: "TDT", desc: "Store information publishing." },
    { name: "WebEpic / SESAMI", desc: "Invoicing and vendor payments." },
    { name: "iShopChangi", desc: "Online store (Retail / F&B)." },
  ];
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1>Apps Directory</h1>
      <p className="mt-1 text-grey-500">
        Systems referenced across Process steps (links are stubs for the
        prototype).
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {apps.map((a) => (
          <div
            key={a.name}
            className="rounded-[var(--radius-2xl)] border border-grey-100 bg-white p-5"
          >
            <div className="font-black text-black">{a.name}</div>
            <p className="mt-1 text-sm text-grey-500">{a.desc}</p>
            <button
              type="button"
              className="mt-4 rounded-[var(--radius-sm)] border border-grey-200 px-3 py-2 text-xs font-bold text-grey-600"
            >
              Open App
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactsPage() {
  const { role, effectiveUnit: unit } = useApp();
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  const people = portalContacts(role);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1>Contacts</h1>
      <p className="mt-1 text-grey-500">
        Key people for Airside F&B / Retail tenancies.
      </p>
      <ul className="mt-6 divide-y divide-grey-75 overflow-hidden rounded-[var(--radius-2xl)] border border-grey-100 bg-white">
        {people.map((p) => (
          <li key={p.email} id={p.id} className="scroll-mt-24 px-5 py-4">
            <div className="font-bold text-black">{p.name}</div>
            <div className="text-sm text-grey-500">{p.role}</div>
            <a
              href={`mailto:${p.email}`}
              className="mt-1 inline-block text-sm font-bold text-purple-600"
            >
              {p.email}
            </a>
          </li>
        ))}
      </ul>

      <section id="bmc" className="mt-10 scroll-mt-24">
        <h2>Building Maintenance Contractor</h2>
        <p className="mt-1 text-grey-500">
          {unit
            ? `Each BMC team has its own contact. These cover ${unit.unitNo} in ${unit.terminal}.`
            : "Each BMC team has its own contact for each terminal."}
        </p>
        <ul className="mt-4 divide-y divide-grey-75 overflow-hidden rounded-[var(--radius-2xl)] border border-grey-100 bg-white">
          {bmcContactsFor(unit)
            .filter((p) => p.service !== "kwp" || !unit || unit.tenancyType === "F&B")
            .map((p) => (
              <li key={p.service} className="flex items-center justify-between gap-3 px-4 py-4 tablet:px-5">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-grey-500">
                    {bmcServiceLabel(p.service)}
                  </div>
                  <div className="font-bold text-black">{p.name}</div>
                  <div className="text-sm text-grey-500">
                    {p.role} · {p.terminals.join(" & ")}
                  </div>
                  <div className="mt-1 truncate text-sm text-grey-500">
                    {p.phone ? `${p.phone} · ${p.email}` : p.email}
                  </div>
                </div>
                <BmcContactActions person={p} />
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
}

