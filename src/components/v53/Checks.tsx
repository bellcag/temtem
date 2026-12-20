import { useId, useState } from "react";
import { ChevronRight } from "lucide-react";
import { TempoModal } from "@/components/dls/SheetFrame";
import { cn } from "@/lib/utils";
import { V53_CHECK_TYPES, type V53Check } from "@/lib/process-v53-checks";

function CheckTile({ check, onOpen }: { check: V53Check; onOpen: () => void }) {
  return (
    <li className="flex">
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "flex w-full min-w-0 items-center gap-3 rounded-[var(--radius-sm)] border px-4 py-4 text-left focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]",
          check.ifApplies
            ? "border-dashed border-grey-200 bg-white hover:bg-grey-50"
            : "border-grey-100 bg-white hover:bg-grey-50",
        )}
      >
        <span className="min-w-0 flex-1">
          {check.ifApplies ? (
            <span className="mb-1 block text-xs leading-4 text-grey-600">{check.ifApplies}</span>
          ) : null}
          <span className="block text-sm leading-[18px] font-bold text-black">{check.title}</span>
          <span className="mt-1 block text-xs leading-4 text-grey-600">{check.people}</span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-grey-500" aria-hidden />
      </button>
    </li>
  );
}

function CheckDialog({ check, onClose }: { check: V53Check; onClose: () => void }) {
  const titleId = useId();
  const type = V53_CHECK_TYPES.find((item) => item.id === check.type);
  return (
    <TempoModal onClose={onClose} titleId={titleId} title={check.title} subtitle={check.ifApplies ?? type?.title}>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {check.points.map((point) => (
          <li key={point} className="text-sm leading-5 text-black">
            {point}
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-3 rounded-[var(--radius-md)] bg-grey-50 px-4 py-4 text-sm leading-5">
        <div>
          <dt className="text-xs leading-4 font-bold text-grey-600">People involved</dt>
          <dd className="mt-1 text-black">{check.people}</dd>
        </div>
        {check.documents ? (
          <div>
            <dt className="text-xs leading-4 font-bold text-grey-600">Documents</dt>
            <dd className="mt-1 text-black">{check.documents}</dd>
          </div>
        ) : null}
      </dl>
    </TempoModal>
  );
}

/** Checks grouped by the kind of action: confirm, submit, request, or test on site. */
export function V53ChecksBody({ checks }: { checks: V53Check[] }) {
  const [open, setOpen] = useState<V53Check | null>(null);
  const groups = [
    ...V53_CHECK_TYPES.map((type) => ({
      ...type,
      rows: checks.filter((check) => check.type === type.id && !check.ifApplies),
    })),
    {
      id: "may-apply",
      title: "May apply to your unit",
      note: "The questionnaire doesn't ask about these. Each one applies only if your unit has what's named. Check with your Project Officer if you're not sure.",
      rows: checks.filter((check) => check.ifApplies),
    },
  ].filter((group) => group.rows.length > 0);

  return (
    <div className="flex flex-col gap-6 px-5 py-4 tablet:px-8">
      <p className="text-sm leading-[18px] text-grey-600">
        Get these done before the unit opens. Screening checks your documents only, so these stay with you and your contractor.
      </p>
      {groups.map((group) => (
        <section key={group.id}>
          <h4 className="text-sm leading-[18px] font-bold text-black">{group.title}</h4>
          <p className="mt-1 text-xs leading-4 text-grey-600">{group.note}</p>
          <ul className="mt-3 grid gap-3 desktop:grid-cols-2">
            {group.rows.map((check) => (
              <CheckTile key={check.id} check={check} onOpen={() => setOpen(check)} />
            ))}
          </ul>
        </section>
      ))}
      {open ? <CheckDialog check={open} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}
