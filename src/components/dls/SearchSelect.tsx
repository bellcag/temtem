import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import caretDown from "@/assets/figma/caret-down.svg";
import searchIcon from "@/assets/figma/search.svg";
import tickIcon from "@/assets/figma/tick.svg";

export type SearchSelectOption = {
  value: string;
  label: string;
  /** Closed-trigger text. The open list still shows `label`. */
  buttonLabel?: string;
  /** Extra words the search matches, such as the terminal or the unit number. */
  keywords?: string;
};

const SHOW_MAX = 100;
/** Up to this many options, the trigger is as wide as the longest one, like a native select. */
const SIZE_TO_LONGEST = 50;

function match(options: SearchSelectOption[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return options;
  const words = q.split(/\s+/);
  const hits = options.filter((row) => {
    const hay = `${row.label} ${row.keywords ?? ""}`.toLowerCase();
    return words.every((word) => hay.includes(word));
  });
  const starts = (row: SearchSelectOption) => (row.label.toLowerCase().startsWith(words[0]) ? 0 : 1);
  return hits.sort((a, b) => starts(a) - starts(b));
}

/** 📥 Inputs & Selections · Input options/Dropdown Search Options. Same trigger as the native select. */
export function SearchSelect({
  label,
  value,
  options,
  onChange,
  placeholder = "Search",
  active = false,
  className,
  labelClassName,
  triggerClassName,
  align = "start",
  matchTrigger = false,
  searchLabel,
  side = "bottom",
  emptyLabel,
  fullOnPhone = false,
}: {
  label: string;
  value: string;
  options: SearchSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  /** A filter is applied: purple border and text, as on the Projects filters. */
  active?: boolean;
  className?: string;
  labelClassName?: string;
  triggerClassName?: string;
  /** `end` opens the list from the right edge on desktop, for a control at the end of a header. */
  align?: "start" | "end";
  /** The list starts at the trigger's left edge and is the trigger's width, not the label's. */
  matchTrigger?: boolean;
  searchLabel?: string;
  /** `top` opens the list above the trigger, for a control on a composer. */
  side?: "bottom" | "top";
  /** Shown on the trigger when nothing is selected. */
  emptyLabel?: string;
  /** Below desktop, the list spans the screen with a 16px margin instead of starting at the trigger. */
  fullOnPhone?: boolean;
}) {
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [phoneBox, setPhoneBox] = useState<CSSProperties | null>(null);

  const placeOnPhone = () => {
    if (!fullOnPhone || matchTrigger || window.innerWidth >= 1280 || !rootRef.current) {
      setPhoneBox(null);
      return;
    }
    const left = rootRef.current.getBoundingClientRect().left;
    setPhoneBox({ left: 16 - left, width: window.innerWidth - 32 });
  };

  const hits = useMemo(() => match(options, query), [options, query]);
  const selected = options.find((row) => row.value === value);
  const cut = hits.slice(0, SHOW_MAX);
  const shown =
    !query.trim() && selected && !cut.includes(selected) ? [selected, ...cut.slice(0, -1)] : cut;
  const capped =
    hits.length > shown.length
      ? `Showing ${shown.length} of ${hits.length}. Type more to narrow it down.`
      : "";
  const status =
    hits.length === 0
      ? "No results found"
      : capped ||
        (query.trim() ? `${hits.length} ${hits.length === 1 ? "match" : "matches"}` : "");

  useEffect(() => {
    if (!open) return;
    const at = query.trim() ? 0 : Math.max(0, shown.findIndex((row) => row.value === value));
    setCursor(at);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, query]);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${cursor}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, cursor]);

  const close = () => {
    setOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  };

  const pick = (next: string) => {
    onChange(next);
    close();
  };

  const onSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setCursor((i) => Math.min(shown.length - 1, i + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setCursor((i) => Math.max(0, i - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (shown[cursor]) pick(shown[cursor].value);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      setOpen(false);
      setQuery("");
    }
  };

  return (
    <div ref={rootRef} className={cn("relative flex min-w-0 items-center gap-2", className)}>
      <span id={labelId} className={cn("shrink-0 text-sm leading-[18px]", labelClassName)}>
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${labelId} ${id}-value`}
        onClick={() => {
          if (!open) placeOnPhone();
          setOpen((on) => !on);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            placeOnPhone();
            setOpen(true);
          }
        }}
        className={cn(
          "relative inline-flex h-10 min-w-0 items-center rounded-[var(--radius-md)] border bg-white pr-8 pl-3 text-left text-sm leading-5 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]",
          active ? "border-purple-600 font-bold text-purple-700" : "border-grey-200 text-black",
          open && "border-purple-600",
          triggerClassName,
        )}
      >
        <span className="grid min-w-0">
          <span
            id={`${id}-value`}
            className={cn("min-w-0 truncate [grid-area:1/1]", !selected && emptyLabel && "text-grey-500")}
          >
            {selected?.buttonLabel ?? selected?.label ?? emptyLabel ?? value}
          </span>
          {options.length <= SIZE_TO_LONGEST
            ? options.map((row) => (
                <span key={row.value} aria-hidden className="invisible h-0 truncate font-bold [grid-area:1/1]">
                  {row.buttonLabel ?? row.label}
                </span>
              ))
            : null}
        </span>
        <img
          src={caretDown}
          alt=""
          aria-hidden
          width={10}
          height={6}
          className={cn(
            "pointer-events-none absolute top-1/2 right-3 h-[6px] w-2.5 -translate-y-1/2 object-contain transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <div
          className={cn(
            "absolute left-0 z-40 flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-grey-200 bg-white shadow-[var(--shadow-lg)]",
            side === "top" ? "bottom-[calc(100%+4px)]" : "top-[calc(100%+4px)]",
            !matchTrigger && "w-[min(328px,calc(100vw-2rem))]",
            !matchTrigger && align === "end" && "desktop:right-0 desktop:left-auto",
          )}
          style={
            matchTrigger && triggerRef.current
              ? { left: triggerRef.current.offsetLeft, width: triggerRef.current.offsetWidth }
              : (phoneBox ?? undefined)
          }
        >
          <div className="flex h-10 shrink-0 items-center gap-2 border-b border-grey-200 px-3.5">
            <span
              aria-hidden
              className="block size-5 shrink-0 bg-grey-400"
              style={{
                WebkitMaskImage: `url("${searchIcon}")`,
                maskImage: `url("${searchIcon}")`,
                WebkitMaskSize: "contain",
                maskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
              }}
            />
            <input
              autoFocus
              type="search"
              role="combobox"
              autoComplete="off"
              aria-label={searchLabel ?? `Search ${label.toLowerCase()}`}
              aria-expanded
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={shown[cursor] ? `${listId}-${cursor}` : undefined}
              placeholder={placeholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onSearchKey}
              className="h-full min-w-0 flex-1 appearance-none bg-transparent text-sm leading-[18px] text-black caret-black outline-none placeholder:text-grey-300 [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={labelId}
            className="flex max-h-[200px] flex-col overflow-y-auto"
          >
            {shown.length === 0 ? (
              <li role="presentation" className="p-0.5">
                <span className="flex px-3 py-2 text-sm leading-[18px] text-black">No results found</span>
              </li>
            ) : null}
            {shown.map((row, index) => {
              const on = row.value === value;
              return (
                <li
                  key={row.value}
                  id={`${listId}-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={on}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => pick(row.value)}
                  onMouseEnter={() => setCursor(index)}
                  className="shrink-0 cursor-pointer p-0.5"
                >
                  <span
                    className={cn(
                      "flex min-h-9 items-center gap-2 rounded-[6px] px-3 py-2 text-sm leading-[18px] text-black",
                      (on || index === cursor) && "bg-grey-50",
                    )}
                  >
                    <span className="min-w-0 flex-1">{row.label}</span>
                    {on ? <img src={tickIcon} alt="" aria-hidden width={20} height={20} className="size-5 shrink-0" /> : null}
                  </span>
                </li>
              );
            })}
          </ul>
          <p aria-live="polite" className="sr-only">
            {status}
          </p>
        </div>
      ) : null}
    </div>
  );
}
