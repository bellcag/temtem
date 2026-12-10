import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import arrowRightIcon from "@/assets/figma/arrow-right.svg";

type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label: string;
  showLabel?: boolean;
  hint?: string;
  error?: string;
  leading?: ReactNode;
  onClear?: () => void;
  /** Trailing action inside the field. Primary purple icon button; the label is the accessible name. */
  action?: { label: string; onClick: () => void; disabled?: boolean };
};

/**
 * Runway Inputs / Input Fields, Type=Search, Size=lg.
 * Field is 44px with an 8px corner, a 24px search icon, and the light-surface focus ring:
 * Purple/600 border plus Focused rings/ring-light. The 4px halo is Purple/600 at 24%
 * composited on white (#dfcfec), so it stays visible on the purple Ask card.
 */
export function SearchField({
  label,
  showLabel = false,
  hint,
  error,
  leading,
  onClear,
  action,
  id,
  className,
  value,
  disabled,
  ...props
}: SearchFieldProps) {
  const fieldId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
  const filled = String(value ?? "").length > 0;

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={fieldId} className={showLabel ? "text-sm leading-5 font-bold text-black" : "sr-only"}>
        {label}
      </label>
      <div
        className={cn(
          "flex h-11 min-w-0 items-center rounded-[var(--radius-md)] border bg-white",
          error ? "border-error-600" : "border-grey-200",
          !error &&
            "focus-within:border-purple-600 focus-within:shadow-[0_0_0_4px_#dfcfec] has-[[aria-expanded=true]]:border-purple-600 has-[[aria-expanded=true]]:shadow-none",
          disabled && "border-grey-100 opacity-40",
        )}
      >
        {leading ? (
          <span className="grid h-full shrink-0 place-items-center pl-3 text-grey-700 [&_img]:size-6 [&_svg]:size-6">
            {leading}
          </span>
        ) : null}
        <input
          id={fieldId}
          type="search"
          disabled={disabled}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-full min-w-0 flex-1 appearance-none bg-transparent px-3 text-base leading-5 text-black outline-none",
            "placeholder:text-grey-300 placeholder:text-ellipsis",
            "[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
          )}
          {...props}
        />
        {onClear && filled ? (
          <button
            type="button"
            className="grid h-full shrink-0 place-items-center px-3 text-grey-700 hover:text-black focus-visible:outline-none"
            aria-label={`Clear ${label}`}
            onClick={onClear}
          >
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
              <path
                fill="currentColor"
                d="M6.3 5.3a1 1 0 0 0-1.4 1.4L10.58 12l-5.68 5.3a1 1 0 1 0 1.36 1.46L12 13.41l5.74 5.35a1 1 0 0 0 1.36-1.46L13.41 12l5.69-5.3a1 1 0 0 0-1.36-1.46L12 10.59 6.3 5.3Z"
              />
            </svg>
          </button>
        ) : null}
        {action ? (
          <button
            type="button"
            aria-label={action.label}
            disabled={action.disabled}
            onClick={action.onClick}
            className="mr-1 grid size-9 shrink-0 place-items-center rounded-[var(--radius-md)] bg-purple-600 text-white hover:bg-purple-700 active:bg-purple-800 focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_rgba(122,53,176,0.24)] disabled:bg-purple-600 disabled:text-white disabled:opacity-100"
          >
            <span
              aria-hidden
              className="block size-5 bg-current"
              style={{
                WebkitMaskImage: `url("${arrowRightIcon}")`,
                maskImage: `url("${arrowRightIcon}")`,
                WebkitMaskSize: "contain",
                maskSize: "contain",
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
              }}
            />
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="text-sm leading-5 text-error-600">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-sm leading-5 text-grey-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
