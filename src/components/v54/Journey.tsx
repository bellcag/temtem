import { cn } from "@/lib/utils";
import tickIcon from "@/assets/figma/tick.svg";
import { ActionButtonIcon } from "@/components/dls/ActionButton";

export type V54Stage = "results" | "screen" | "apply";

export function V54Journey({
  current,
  screenNote,
  applyNote,
  passed,
  onGo,
  className,
}: {
  current: V54Stage;
  screenNote: string;
  applyNote: string;
  passed?: boolean;
  onGo: (stage: V54Stage) => void;
  className?: string;
}) {
  const items: { id: V54Stage; n: number; title: string; note: string }[] = [
    { id: "results", n: 1, title: "Your results", note: "What your works need" },
    { id: "screen", n: 2, title: "Screen documents", note: screenNote },
    { id: "apply", n: 3, title: "Apply in OneCalendar", note: applyNote },
  ];

  return (
    <ol
      className={cn("flex flex-col gap-3 tablet:flex-row tablet:gap-0", className)}
      aria-label="Your progress"
    >
      {items.map((item, index) => {
        const on = item.id === current;
        const done = !on && (item.id === "results" || (item.id === "screen" && passed));
        const clickable = !on;
        const body = (
          <>
            <span className="relative flex shrink-0 items-center justify-center tablet:w-full">
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full text-xs leading-4 font-bold",
                  on && "bg-purple-600 text-grey-25 shadow-[0_0_0_2px_#fff,0_0_0_4px_var(--color-purple-300)]",
                  done && "bg-purple-200 text-purple-600",
                  !on && !done && "border-2 border-grey-100 text-grey-300",
                )}
              >
                {done ? <ActionButtonIcon src={tickIcon} className="size-3.5" /> : item.n}
              </span>
              {index < items.length - 1 ? (
                <span
                  className={cn(
                    "absolute top-1/2 left-[calc(50%+20px)] right-[calc(-50%+20px)] hidden h-0.5 -translate-y-1/2 rounded-full tablet:block",
                    done ? "bg-purple-600" : "bg-grey-100",
                  )}
                />
              ) : null}
            </span>
            <span
              className={cn(
                "flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left tablet:mt-3 tablet:items-center tablet:px-3 tablet:text-center",
                clickable && "rounded-[var(--radius-md)] tablet:py-1 tablet:group-hover:bg-purple-200",
              )}
            >
              <span
                className={cn(
                  "text-base leading-5 font-bold",
                  on ? "text-purple-600" : done ? "text-grey-600" : "text-grey-700",
                  clickable && "group-hover:text-purple-600 group-hover:underline group-hover:underline-offset-[3px]",
                )}
              >
                {item.title}
                {clickable ? <span className="ml-1.5 inline-block size-1.5 rotate-45 border-t-2 border-r-2 border-current opacity-55" /> : null}
              </span>
              <span className={cn("text-sm leading-[18px] tablet:min-h-9", on ? "text-purple-600" : "text-grey-600")}>{item.note}</span>
            </span>
          </>
        );

        return (
          <li key={item.id} className="flex min-w-0 flex-1 flex-col items-stretch tablet:items-center">
            {clickable ? (
              <button
                type="button"
                role="link"
                aria-label={`Go to ${item.title}`}
                onClick={() => onGo(item.id)}
                className="group flex w-full items-start gap-3 rounded-[var(--radius-md)] px-1 py-1 text-left focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_rgba(158,119,237,0.24)] tablet:flex-col tablet:items-center tablet:gap-0 tablet:px-0 tablet:py-0 tablet:text-center"
              >
                {body}
              </button>
            ) : (
              <div className="flex w-full items-start gap-3 px-1 py-1 tablet:flex-col tablet:items-center tablet:gap-0 tablet:px-0 tablet:py-0" aria-current="step">
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
