import { useEffect, useId, useRef, useState } from "react";
import caretDown from "@/assets/figma/caret-down.svg";
import tickIcon from "@/assets/figma/tick.svg";
import { cn } from "@/lib/utils";

export type StageOption = {
  id: string;
  title: string;
  support: string;
  label: string;
};

/** Closed field is Inputs / Input Fields. The open list is the section dropdown. */
export function StageField({
  value,
  options,
  onPick,
}: {
  value: string;
  options: StageOption[];
  onPick: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = options.find((row) => row.id === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative mt-3 tablet:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((on) => !on)}
        className="relative flex h-9 w-full items-center rounded-[var(--radius-md)] border border-grey-200 bg-white pr-10 pl-3 text-left text-sm leading-[18px] font-bold text-black focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
      >
        <span className="min-w-0 truncate">{current?.label}</span>
        <img
          src={caretDown}
          alt=""
          aria-hidden
          width={10}
          height={6}
          className="pointer-events-none absolute top-1/2 right-3 h-[6px] w-2.5 -translate-y-1/2 object-contain"
        />
      </button>
      {open ? (
        <div
          id={listId}
          role="listbox"
          aria-label="Stage"
          className="absolute top-[calc(100%+4px)] left-0 z-30 max-h-80 w-[332px] overflow-y-auto rounded-[var(--radius-md)] border border-grey-200 bg-white shadow-[var(--shadow-lg)]"
        >
          {options.map((row) => {
              const on = row.id === current?.id;
              return (
                <div key={row.id} role="presentation" className="p-0.5">
                  <button
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => {
                      onPick(row.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--color-purple-600)]",
                      on ? "bg-grey-50" : "hover:bg-grey-50",
                    )}
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate text-sm leading-[18px] text-black">{row.title}</span>
                      <span className="truncate text-sm leading-[18px] text-grey-500">{row.support}</span>
                    </span>
                    {on ? <img src={tickIcon} alt="" aria-hidden width={20} height={20} className="size-5 shrink-0" /> : null}
                  </button>
                </div>
              );
            })}
        </div>
      ) : null}
    </div>
  );
}
