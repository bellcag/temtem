import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Buttons/Icon Semi-Rounded. B2B icon-only. Type Secondary (Colored), Size lg.
 *  Solid Base/White so the control stays opaque over scrolling content.
 *  Border Purple/300, icon Purple/600, hover fill Purple/100 and icon Purple/500.
 *  Focused is the 4px brand ring at 24%. */
export function Button({
  type = "Secondary (Colored)",
  size = "lg",
  "aria-label": ariaLabel,
  onClick,
  children,
  className,
}: {
  type?: "Secondary (Colored)";
  size?: "lg";
  "aria-label": string;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      data-type={type}
      data-size={size}
      className={cn(
        "inline-flex aspect-square size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)]",
        "border border-purple-300 bg-white text-purple-600",
        "hover:bg-purple-100 hover:text-purple-500",
        "[&_span]:bg-current",
        "focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_rgba(158,119,237,0.24)]",
        className,
      )}
    >
      {children}
    </button>
  );
}
