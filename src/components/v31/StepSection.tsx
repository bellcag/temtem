import { useId, type ReactNode } from "react";
import caretDown from "@/assets/figma/caret-down.svg";
import { cn } from "@/lib/utils";

/** Chapter well: Grey/50, no stroke — child cards keep the outline. */
export const STEP_SECTION_CLASS = cn(
  "flex shrink-0 scroll-mt-16 flex-col gap-4 rounded-[var(--radius-xl)] bg-grey-50 px-4 py-4",
  "[&_article]:gap-4 [&_article]:rounded-none [&_article]:bg-transparent [&_article]:p-0 [&_article]:shadow-none [&_article]:tablet:gap-4 [&_article]:tablet:p-0 [&_article>div>div]:gap-4 [&_article>div>div]:tablet:gap-4 [&_article_a.font-bold.text-purple-600]:font-normal",
);

export const STEP_INSET_CLASS =
  "rounded-[var(--radius-xl)] border border-grey-200 bg-white px-4 py-4 shadow-[var(--shadow-light-bg)] tablet:px-6 tablet:py-6";

/** The stage row is the button, so this is the visual only.
 *  Journey header: 24px box, 12×7 glyph, Grey/700. Open points up. */
function SectionCaret({ open, journey = false }: { open: boolean; journey?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center",
        journey ? "size-6 text-grey-700" : "size-5 text-grey-600",
      )}
    >
      <span
        className={cn("block bg-current", journey ? "h-[7px] w-3" : "size-4")}
        style={{
          WebkitMaskImage: `url("${caretDown}")`,
          maskImage: `url("${caretDown}")`,
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          transform: journey
            ? open
              ? "rotate(180deg)"
              : "rotate(0deg)"
            : open
              ? "rotate(0deg)"
              : "rotate(-90deg)",
        }}
      />
    </span>
  );
}

export function StepSection({
  id,
  title,
  mark,
  lead,
  extra,
  children,
  className,
  heading = "h2",
  open,
  onToggle,
  bare = false,
  well = false,
  linked = false,
  stageHeader = false,
  releaseCard = false,
}: {
  id?: string;
  title: string;
  /** Sequence label, set beside the title rather than inside it. */
  mark?: string;
  lead?: string;
  extra?: ReactNode;
  children?: ReactNode;
  className?: string;
  heading?: "h2" | "h3";
  open?: boolean;
  onToggle?: () => void;
  /** Title on the page, cards carry the surface. */
  bare?: boolean;
  /** Grey step well inside a white stage, as on the v36 key screens. */
  well?: boolean;
  /** Continues the index line from the step list above. */
  linked?: boolean;
  /** JourneyStageHeader: 18/22 title, 12/16 stage label, 24px caret. */
  stageHeader?: boolean;
  /** The card owns its padding. Do not let the stage rule zero it. */
  releaseCard?: boolean;
}) {
  const bodyId = useId();
  const Heading = heading;
  const collapsible = Boolean(onToggle);
  const shown = !collapsible || open !== false;
  const headingBlock = (
    <>
      <Heading
        className={cn(
          bare
            ?             stageHeader
              ? releaseCard
                ? "text-base leading-5 font-bold text-black tablet:text-lg tablet:leading-[22px]"
                : "text-lg leading-[22px] font-bold text-black"
              : well
                ? "text-base leading-5 font-bold text-black desktop:text-lg desktop:leading-[22px]"
                : "text-base leading-5 font-bold text-black desktop:text-lg desktop:leading-6"
            : "text-sm leading-[18px] font-bold text-black desktop:text-base desktop:leading-5",
          mark && "flex min-w-0 items-baseline gap-2",
        )}
      >
        {mark ? (
          <span
            className={cn(
              "shrink-0 text-xs leading-4 font-bold uppercase text-purple-700",
              stageHeader ? "tracking-normal" : "tracking-[0.06em]",
            )}
          >
            {mark}
          </span>
        ) : null}
        <span className="min-w-0">{title}</span>
      </Heading>
      {lead ? (
        <p
          className={
            bare
              ? "mt-2 text-sm leading-[18px] text-grey-600"
              : "mt-2 text-xs leading-4 text-grey-600 desktop:mt-3 desktop:text-sm desktop:leading-[18px]"
          }
        >
          {lead}
        </p>
      ) : null}
      {extra}
    </>
  );
  return (
    <section
      id={id}
      className={cn(
        releaseCard
          ? "flex shrink-0 scroll-mt-16 flex-col gap-4 rounded-[var(--radius-xl)] bg-grey-50 px-4 py-4"
          : STEP_SECTION_CLASS,
        releaseCard && "!gap-0 overflow-hidden rounded-[var(--radius-xl)] border border-grey-100 bg-grey-25 p-0",
        bare &&
          !releaseCard &&
          (well
            ? "!gap-0 overflow-hidden border border-grey-200 bg-white p-0"
            : "!gap-2 border border-grey-75 bg-white px-4 py-4 tablet:px-6 tablet:py-5"),
        linked &&
          "relative !pl-10 before:pointer-events-none before:absolute before:top-0 before:bottom-0 before:left-3 before:z-[1] before:w-0.5 before:bg-purple-600",
        className,
      )}
    >
      {collapsible ? (
        <button
          type="button"
          aria-expanded={shown}
          aria-controls={bodyId}
          onClick={onToggle}
          className={cn(
            "group flex w-full items-center rounded-[var(--radius-sm)] text-left focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]",
            stageHeader
              ? releaseCard
                ? "gap-4 px-6 py-4 tablet:py-6"
                : "gap-4 px-6 pt-5 pb-4"
              : "gap-3",
            well && !stageHeader && "px-4 py-4 desktop:px-6",
          )}
        >
          <span className="min-w-0 flex-1">{headingBlock}</span>
          <SectionCaret open={shown} journey={stageHeader} />
        </button>
      ) : (
        <div>{headingBlock}</div>
      )}
      {shown ? (
        <>
          {bare && !well && !releaseCard ? (
            <div
              aria-hidden
              className="-mx-4 mt-2 h-px w-[calc(100%+32px)] shrink-0 bg-black/10 tablet:-mx-6 tablet:w-[calc(100%+48px)]"
            />
          ) : null}
          <div
            id={collapsible ? bodyId : undefined}
            className={releaseCard ? "bg-grey-50 p-6" : well ? "bg-grey-50 px-4 py-5 desktop:px-6" : bare ? "mt-2" : undefined}
          >
            {children}
          </div>
        </>
      ) : null}
    </section>
  );
}

export function StepInsetList({
  inset,
  children,
}: {
  inset: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col", inset && "gap-4")}>{children}</div>
  );
}

export function StepInset({
  id,
  inset = true,
  focus,
  linked = false,
  className,
  children,
}: {
  id?: string;
  inset?: boolean;
  focus?: boolean;
  linked?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className={cn(
        "scroll-mt-8",
        inset && STEP_INSET_CLASS,
        focus &&
          "rounded-[var(--radius-xl)] outline outline-2 -outline-offset-2 outline-purple-600",
        linked &&
          "relative before:absolute before:top-6 before:-left-7 before:z-[2] before:w-7",
        linked &&
          (focus
            ? "before:h-1 before:bg-purple-600 !border-l-purple-600"
            : "before:h-0.5 before:bg-purple-300"),
        className,
      )}
    >
      {children}
    </div>
  );
}
