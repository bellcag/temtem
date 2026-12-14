import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import xClose from "@/assets/figma/x-close.svg";
import { ActionButton, ActionButtonIcon } from "@/components/dls/ActionButton";
import checkCompleteIcon from "@/assets/figma/check-complete.svg";

const PHONE = 768;
/** Room above a phone sheet so the rounded top and title stay on screen. */
const TOP_GAP = 56;

/** Visible phone area. Null from tablet up, where the panel is a centered modal. */
export function usePhoneSheetFrame() {
  const [frame, setFrame] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    const sync = () => {
      if (window.innerWidth >= PHONE || !vv) {
        setFrame(null);
        return;
      }
      setFrame({ top: vv.offsetTop, height: vv.height });
    };
    sync();
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);
  return frame;
}

export function phoneOverlayStyle(
  frame: { top: number; height: number } | null,
): CSSProperties | undefined {
  if (!frame) return undefined;
  return { top: frame.top, height: frame.height, bottom: "auto" };
}

export function phonePanelStyle(
  frame: { top: number; height: number } | null,
  fill = false,
): CSSProperties | undefined {
  if (!frame) return undefined;
  const max = Math.max(160, frame.height - TOP_GAP);
  return { maxHeight: max, ...(fill ? { height: max } : {}) };
}

/**
 * Phone: a bottom sheet with a gap at the top.
 * Tablet and up: a centered modal with space on every side.
 */
export function SheetFrame({
  onClose,
  closeLabel,
  titleId,
  fill = false,
  wide = false,
  zClass = "z-50",
  children,
}: {
  onClose: () => void;
  closeLabel: string;
  titleId: string;
  /** Tall viewers take the sheet height. Short notes stay as tall as their content. */
  fill?: boolean;
  wide?: boolean;
  zClass?: string;
  children: ReactNode;
}) {
  const frame = usePhoneSheetFrame();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div
      className={cn(
        "fixed inset-0 flex items-end tablet:items-center tablet:justify-center tablet:p-8",
        zClass,
      )}
      style={phoneOverlayStyle(frame)}
    >
      <button
        type="button"
        aria-label={closeLabel}
        className="absolute inset-0 bg-[rgba(18,18,18,0.6)] backdrop-blur-[16px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={phonePanelStyle(frame, fill)}
        className={cn(
          "relative flex w-full min-h-0 flex-col overflow-hidden bg-white shadow-[var(--shadow-light-bg)]",
          "max-h-[calc(100svh-3.5rem)] rounded-t-[var(--radius-2xl)]",
          "pb-[env(safe-area-inset-bottom)]",
          fill && "h-[calc(100svh-3.5rem)]",
          "tablet:max-h-[80vh] tablet:rounded-[var(--radius-2xl)] tablet:pb-0",
          fill && "tablet:h-[80vh]",
          wide ? "tablet:max-w-5xl" : "tablet:max-w-md",
        )}
      >
        {children}
      </aside>
    </div>
  );
}

/**
 * `_Components/Projects/MarkedDoneDialog` used as the send result.
 * Success and failure share the card. The words are the result of emailing the team.
 */
export function SendTeamDialog({
  outcome = "sent",
  onClose,
  onRetry,
}: {
  outcome?: "sent" | "failed";
  onClose: () => void;
  /** Failed send only. Sends the same flag again. */
  onRetry?: () => void;
}) {
  const titleId = useId();
  const sent = outcome === "sent";
  const title = sent ? "Sent to the team" : "Not sent to the team";
  const body = sent
    ? "We’ll email this reply so the team can look into it."
    : "The send did not go through.";
  return createPortal(
    <SheetFrame onClose={onClose} closeLabel="Close" titleId={titleId}>
      <div className="flex flex-col items-center px-8 pt-8 pb-6 text-center">
        {sent ? (
          <img src={checkCompleteIcon} alt="" width={56} height={56} />
        ) : (
          <SendFailedIcon />
        )}
        <div className="mt-4 flex flex-col gap-2">
          <h2 id={titleId} className="text-xl leading-7 font-bold text-black">
            {title}
          </h2>
          <p className="text-sm leading-[18px] text-grey-600">{body}</p>
        </div>
        {sent ? (
          <ActionButton className="mt-6 w-full rounded-[var(--radius-md)]" onClick={onClose}>
            Close
          </ActionButton>
        ) : (
          <div className="mt-6 flex w-full flex-col gap-3 tablet:flex-row">
            <ActionButton variant="secondary" className="order-2 w-full rounded-[var(--radius-md)] tablet:order-1 tablet:min-w-0 tablet:flex-1" onClick={onClose}>
              Close
            </ActionButton>
            <ActionButton className="order-1 w-full rounded-[var(--radius-md)] tablet:order-2 tablet:min-w-0 tablet:flex-1" onClick={onRetry}>
              Try Again
            </ActionButton>
          </div>
        )}
      </div>
    </SheetFrame>,
    document.body,
  );
}

function SendFailedIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 16 16" aria-hidden>
      <path
        d="M7.99992 14.6668C11.6818 14.6668 14.6666 11.6821 14.6666 8.00016C14.6666 4.31826 11.6818 1.3335 7.99992 1.3335C4.31802 1.3335 1.33325 4.31826 1.33325 8.00016C1.33325 11.6821 4.31802 14.6668 7.99992 14.6668Z"
        fill="white"
      />
      <path
        fillRule="evenodd"
        d="M7.99992 13.3335C10.9454 13.3335 13.3333 10.9457 13.3333 8.00016C13.3333 5.05464 10.9454 2.66683 7.99992 2.66683C5.0544 2.66683 2.66659 5.05464 2.66659 8.00016C2.66659 10.9457 5.0544 13.3335 7.99992 13.3335ZM14.6666 8.00016C14.6666 11.6821 11.6818 14.6668 7.99992 14.6668C4.31802 14.6668 1.33325 11.6821 1.33325 8.00016C1.33325 4.31826 4.31802 1.3335 7.99992 1.3335C11.6818 1.3335 14.6666 4.31826 14.6666 8.00016Z"
        fill="#cc1000"
      />
      <path
        d="M5.4 5.4 L10.6 10.6 M10.6 5.4 L5.4 10.6"
        stroke="#cc1000"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Runway Modal, Type=Checkboxes. 400px card, 12px radius, 44px close.
 * Phone is the same card, inset 16, with the actions stacked and the primary on top.
 */
export function DlsCheckboxModal({
  onClose,
  titleId,
  title,
  subtitle,
  children,
}: {
  onClose: () => void;
  titleId: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 tablet:p-8">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-[rgba(18,18,18,0.6)] backdrop-blur-[16px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[80vh] w-full max-w-[400px] min-h-0 flex-col overflow-hidden rounded-[var(--radius-xl)] bg-white shadow-[var(--shadow-light-bg)]"
      >
        <header className="relative shrink-0 px-6 pt-6 pb-5">
          <h2 id={titleId} className="pr-10 text-lg leading-[22px] font-bold text-black">
            {title}
          </h2>
          {subtitle ? <p className="mt-1 text-sm leading-5 text-grey-600">{subtitle}</p> : null}
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="absolute top-2 right-2 grid size-11 place-items-center rounded-[var(--radius-md)] hover:bg-grey-50 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
          >
            <img src={xClose} alt="" width={24} height={24} />
          </button>
        </header>
        <div className="flex min-h-0 flex-col overflow-y-auto">{children}</div>
      </aside>
    </div>,
    document.body,
  );
}

/**
 * TeMPo modal (TeMPo Designs `2610:86484`): 576px, 16px corner, 32px padding, 24px between rows.
 * Title 18/22 bold, subtitle 14/18 grey-700, 20px close. Phones get the bottom sheet from
 * `_Components/Projects/HowItWorksDialog` Format=Mobile: 8px top corners, left-aligned 20/28 title,
 * 14/18 grey-600 subtitle, 40px close with a 16px icon, header 24/24/8/24, content 16/24/24/24.
 */
export function TempoModal({
  onClose,
  closeLabel = "Close",
  closeIcon,
  titleId,
  title,
  subtitle,
  children,
}: {
  onClose: () => void;
  closeLabel?: string;
  /** Icons/Black/Close. The default stays the 20px stroke used by the other dialogs. */
  closeIcon?: string;
  titleId: string;
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  const frame = usePhoneSheetFrame();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end tablet:items-center tablet:justify-center tablet:p-8"
      style={phoneOverlayStyle(frame)}
    >
      <button
        type="button"
        aria-label={closeLabel}
        className="absolute inset-0 bg-[rgba(18,18,18,0.6)] backdrop-blur-[16px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={phonePanelStyle(frame)}
        className="relative flex max-h-[calc(100svh-3.5rem)] w-full min-h-0 flex-col overflow-hidden rounded-t-[var(--radius-md)] bg-white shadow-[var(--shadow-light-bg)] tablet:max-h-[80vh] tablet:max-w-[576px] tablet:gap-6 tablet:rounded-[var(--radius-2xl)] tablet:p-8"
      >
        <header className="shrink-0 px-6 pt-6 pb-2 tablet:flex tablet:items-start tablet:gap-4 tablet:p-0">
          <div className="min-w-0 tablet:flex-1">
            <div className="flex items-center gap-4">
              <h2 id={titleId} className="min-w-0 flex-1 text-[20px] leading-7 font-bold text-black tablet:text-[18px] tablet:leading-[22px]">
                {title}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-[var(--radius-md)] hover:bg-grey-50 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] tablet:hidden",
                  closeIcon ? "text-grey-700" : "text-black",
                )}
              >
                <ActionButtonIcon src={closeIcon ?? xClose} className={closeIcon ? "size-6" : "size-4"} />
              </button>
            </div>
            {subtitle ? <p className="mt-1 text-sm leading-[18px] text-grey-600 tablet:text-grey-700">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className={cn(
              "hidden shrink-0 place-items-center hover:bg-grey-50 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] tablet:grid",
              closeIcon
                ? "text-grey-700 tablet:size-6"
                : "size-10 rounded-[var(--radius-md)] text-black tablet:size-5 tablet:rounded-[var(--radius-sm)] tablet:text-grey-700 tablet:hover:bg-transparent tablet:hover:text-black",
            )}
          >
            <ActionButtonIcon src={closeIcon ?? xClose} className={closeIcon ? "size-6" : "size-5"} />
          </button>
        </header>
        {children ? (
          <div className="flex min-h-0 flex-col gap-6 overflow-y-auto px-6 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] tablet:p-0">
            {children}
          </div>
        ) : null}
      </aside>
    </div>,
    document.body,
  );
}

/** CTAs row: two equal 44px buttons, 16px apart. Phones stack them, primary on top. */
export function ModalActions({ children }: { children: ReactNode }) {
  return <div className="flex shrink-0 flex-col-reverse gap-3 tablet:flex-row tablet:gap-4">{children}</div>;
}

/** Buttons/Text Semi-Rounded, Size=lg, as placed in the TeMPo modal CTAs. */
export const MODAL_BUTTON = "h-11 w-full min-w-0 shrink-0 rounded-[var(--radius-md)] text-base leading-5 tablet:flex-1";

/**
 * Confirm is the TeMPo modal: 640px, 16px corner, 32px padding, 24px gap, 20px close.
 * Longer dialogs use the phone sheet: 16px top radius, centered 16px title, 24px close.
 */
export function JourneyDialog({
  onClose,
  closeLabel,
  titleId,
  title,
  subtitle,
  confirm = false,
  children,
}: {
  onClose: () => void;
  closeLabel: string;
  titleId: string;
  title: string;
  subtitle?: string;
  /** A centered popup on every screen. The sheet stays for longer dialogs. */
  confirm?: boolean;
  children: ReactNode;
}) {
  const frame = usePhoneSheetFrame();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  if (confirm) {
    return createPortal(
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 tablet:p-8">
        <button
          type="button"
          aria-label={closeLabel}
          className="absolute inset-0 bg-[rgba(18,18,18,0.6)] backdrop-blur-[16px]"
          onClick={onClose}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="relative flex max-h-[80vh] w-full max-w-[640px] min-h-0 flex-col gap-6 overflow-hidden rounded-[var(--radius-2xl)] bg-white p-8 shadow-[var(--shadow-light-bg)]"
        >
          <header className="flex shrink-0 items-start gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h2 id={titleId} className="text-[18px] leading-[22px] font-bold text-black">
                {title}
              </h2>
              {subtitle ? <p className="text-sm leading-[18px] text-grey-700">{subtitle}</p> : null}
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="grid size-5 shrink-0 place-items-center text-black hover:text-grey-700 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]"
            >
              <img src={xClose} alt="" width={20} height={20} className="size-5" />
            </button>
          </header>
          <div className="flex min-h-0 flex-col overflow-y-auto">
            {children}
          </div>
        </aside>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end tablet:items-center tablet:justify-center tablet:p-8"
      style={phoneOverlayStyle(frame)}
    >
      <button
        type="button"
        aria-label={closeLabel}
        className="absolute inset-0 bg-[rgba(18,18,18,0.6)] backdrop-blur-[16px]"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={phonePanelStyle(frame)}
        className="relative flex max-h-[calc(100svh-3.5rem)] w-full min-h-0 flex-col overflow-hidden rounded-t-[var(--radius-2xl)] bg-white pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-light-bg)] tablet:max-h-[80vh] tablet:max-w-[640px] tablet:rounded-[var(--radius-md)] tablet:pb-0"
      >
        <header className={cn("relative shrink-0 px-4 tablet:flex tablet:items-start tablet:justify-start tablet:gap-4 tablet:px-6 tablet:pt-6 tablet:pb-2", subtitle ? "pt-5 pb-4" : "flex h-16 items-center justify-center")}>
          <div className={cn("min-w-0 px-8 tablet:flex-1 tablet:px-0", subtitle && "flex flex-col items-center gap-2 tablet:items-start")}>
            <h2 id={titleId} className="text-center text-base leading-[22px] font-bold text-[#121212] tablet:text-left tablet:text-[20px] tablet:leading-7 tablet:text-black">
              {title}
            </h2>
            {subtitle ? (
              <p className="text-center text-sm leading-5 text-grey-600 tablet:text-left">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className={cn("absolute right-4 grid size-6 place-items-center rounded-[var(--radius-md)] hover:bg-grey-50 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)] tablet:static tablet:top-auto tablet:right-auto tablet:size-10", subtitle ? "top-5" : "top-1/2 -translate-y-1/2 tablet:translate-y-0")}
          >
            <img src={xClose} alt="" width={24} height={24} className="size-6 tablet:size-4" />
          </button>
        </header>
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-6 pb-8 tablet:pt-4 tablet:pb-6">
          {children}
        </div>
      </aside>
    </div>,
    document.body,
  );
}
