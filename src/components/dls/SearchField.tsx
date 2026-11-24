import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const SearchField = forwardRef<
  HTMLInputElement,
  {
    id: string;
    label: string;
    showLabel?: boolean;
    leading?: ReactNode;
    trailing?: ReactNode;
    onClear?: () => void;
  } & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className" | "type">
>(function SearchField(
  { id, label, showLabel = false, leading, trailing, onClear, className, value, ...rest },
  ref,
) {
  const typed = String(value ?? "").length > 0;

  return (
    <div className={cn("min-w-0 flex-1", showLabel && "flex flex-col gap-2")}>
      <label htmlFor={id} className={showLabel ? "text-sm leading-[18px] font-bold text-black" : "sr-only"}>
        {label}
      </label>
      <div className="group relative">
        {leading ? (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-grey-400 group-focus-within:text-purple-600 group-has-[[aria-expanded=true]]:text-purple-600">
            {leading}
          </span>
        ) : null}
        <input
          ref={ref}
          id={id}
          type="search"
          autoComplete="off"
          value={value}
          className={cn(
            "h-12 w-full min-w-0 appearance-none rounded-[var(--radius-sm)] border border-grey-200 bg-white px-3 text-base leading-5 text-black text-ellipsis placeholder:text-grey-300 placeholder:text-ellipsis",
            leading && "pl-10",
            (typed && onClear) || trailing ? "pr-10" : null,
            "outline-none",
            "focus-visible:border-purple-600 focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] focus-visible:outline-none",
            "aria-expanded:border-purple-600 aria-expanded:shadow-none",
            "disabled:border-grey-100 disabled:opacity-40",
            "[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
            className,
          )}
          {...rest}
        />
        {typed && onClear ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={onClear}
            className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-[var(--radius-sm)] text-grey-400 hover:bg-grey-50 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
          >
            {trailing ?? (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            )}
          </button>
        ) : trailing ? (
          <span className="absolute top-1/2 right-3 -translate-y-1/2">{trailing}</span>
        ) : null}
      </div>
    </div>
  );
});
