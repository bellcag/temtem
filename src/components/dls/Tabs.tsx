import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type DlsTab<Id extends string> = {
  id: Id;
  label: ReactNode;
  /** Runway Badge · Size=sm, Type=Pill color. Brand on the selected tab, Gray on the rest. */
  count?: number;
  ariaLabel?: string;
  tabId?: string;
  panelId?: string;
};

/**
 * ➗ Components · Tabs, Style=withLabels, holding Tab item, Type=Horizontal.
 * Tab item: 48px high, padding 12/8, S Body Text 14, 2px bottom line.
 * Selected is black on Purple Primary/600. Unselected is Grey/400 on Grey/700 at 20%.
 * Hover takes the colours of State=Default.
 */
export function DlsTabs<Id extends string>({
  tabs,
  value,
  onChange,
  label,
  className,
}: {
  tabs: DlsTab<Id>[];
  value: Id;
  onChange: (id: Id) => void;
  label: string;
  className?: string;
}) {
  const list = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const at = tabs.findIndex((tab) => tab.id === value);
    const next =
      event.key === "ArrowRight"
        ? (at + 1) % tabs.length
        : event.key === "ArrowLeft"
          ? (at - 1 + tabs.length) % tabs.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? tabs.length - 1
              : -1;
    if (next < 0 || !tabs[next]) return;
    event.preventDefault();
    onChange(tabs[next].id);
    list.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn(
        "flex overflow-x-auto border-b border-grey-200 [scrollbar-width:none] tablet:gap-1 [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {tabs.map((tab) => {
        const on = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={tab.tabId}
            aria-label={tab.ariaLabel}
            aria-selected={on}
            aria-controls={tab.panelId}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={cn(
              "inline-flex h-12 shrink-0 items-center justify-center gap-1 border-b-2 px-2 text-sm leading-[18px] font-bold whitespace-nowrap focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--color-purple-600)]",
              on ? "border-purple-600 text-black" : "border-grey-700/20 text-grey-400 hover:border-black hover:text-black",
            )}
          >
            {tab.label}
            {tab.count != null ? (
              <span
                className={cn(
                  "inline-flex h-[22px] items-center rounded-full border px-[7px] text-xs leading-[18px] font-medium tabular-nums",
                  on ? "border-purple-200 bg-purple-200 text-purple-700" : "border-grey-200 bg-grey-50 text-grey-700",
                )}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
