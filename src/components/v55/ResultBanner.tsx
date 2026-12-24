import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import checkIcon from "@/assets/figma/check.svg";
import alertIcon from "@/assets/figma/exclamation-alert.svg";

const TONE = {
  warning: { wrap: "border-warning-300 bg-warning-100", icon: "bg-warning-700", src: alertIcon },
  success: { wrap: "border-success-300 bg-success-100", icon: "bg-success-600", src: checkIcon },
};

/** `_Atoms/Banner` (734:25495) Type=Warning | Success, as placed on the Application Screener results screens. */
export function V55ResultBanner({
  tone,
  title,
  icon = true,
  className,
  children,
}: {
  tone: keyof typeof TONE;
  title?: string;
  icon?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const paint = TONE[tone];
  const mask = `url("${paint.src}") center / contain no-repeat`;
  return (
    <div
      role="note"
      className={cn(
        "flex w-full items-start gap-3 rounded-[var(--radius-md)] border px-5 py-4 text-sm leading-[18px] text-black tablet:text-base tablet:leading-5",
        paint.wrap,
        className,
      )}
    >
      {icon ? (
        <span aria-hidden className={cn("block size-6 shrink-0", paint.icon)} style={{ WebkitMask: mask, mask }} />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {title ? <p className="font-bold">{title}</p> : null}
        <div className="flex flex-col gap-2">{children}</div>
      </div>
    </div>
  );
}
