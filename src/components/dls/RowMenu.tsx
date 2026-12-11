import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, MoreVertical } from "lucide-react";
import { ActionButtonIcon, IconFullRoundedButton, IconSemiMonoButton } from "@/components/dls/ActionButton";
import moreVerticalIcon from "@/assets/figma/more-vertical.svg";
import { cn } from "@/lib/utils";

export type RowMenuItem = {
  id: string;
  label: string;
  onSelect: () => void;
  danger?: boolean;
};

/** "More actions" button for a table row. The menu is portalled so the table's overflow can't clip it. */
export function RowMenu({
  label,
  items,
  vertical = false,
  className,
  iconFullRounded = false,
  semiRounded = false,
  iconSrc = moreVerticalIcon,
  iconClassName = "size-4",
}: {
  label: string;
  items: RowMenuItem[];
  vertical?: boolean;
  className?: string;
  iconFullRounded?: boolean;
  /** Buttons/Icon Semi-Rounded, Type Tertiary (Mono), Size sm. 28px, 16px icon, no fill. */
  semiRounded?: boolean;
  /** Icons/Black glyph. Toolbar uses the 20px More-Vertical. */
  iconSrc?: string;
  iconClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [box, setBox] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      setBox({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
    };
    place();
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("resize", place);
    window.addEventListener("scroll", close, true);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", close, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (items.length === 0) return null;

  return (
    <>
      {semiRounded ? (
        <IconSemiMonoButton
          ref={buttonRef}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className={cn(open && "bg-grey-50", className)}
        >
          <ActionButtonIcon src={iconSrc} className={iconClassName} />
        </IconSemiMonoButton>
      ) : iconFullRounded ? (
        <IconFullRoundedButton
          ref={buttonRef}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className={cn(open && "bg-purple-200", className)}
        >
          <MoreVertical aria-hidden className="size-5" />
        </IconFullRoundedButton>
      ) : (
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-[var(--radius-md)] text-grey-700 hover:bg-grey-50 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]",
          open && "bg-grey-50",
          className,
        )}
      >
        {vertical ? <MoreVertical aria-hidden size={20} /> : <MoreHorizontal aria-hidden size={16} />}
      </button>
      )}
      {open && box
        ? createPortal(
            <>
              <button
                type="button"
                aria-label="Close actions"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setOpen(false)}
              />
              <div
                role="menu"
                aria-label={label}
                style={{ top: box.top, right: box.right }}
                className="fixed z-50 min-w-40 overflow-hidden rounded-[var(--radius-md)] border border-grey-200 bg-white shadow-[var(--shadow-lg)]"
              >
                {items.map((item) => (
                  <div key={item.id} className="p-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      item.onSelect();
                    }}
                    className={cn(
                      "flex min-h-9 w-full items-center rounded-[6px] px-3 py-2 text-left text-sm leading-[18px] text-black hover:bg-grey-50 focus-visible:bg-grey-50 focus-visible:outline-none",
                      item.danger && "text-error-600",
                    )}
                  >
                    {item.label}
                  </button>
                  </div>
                ))}
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}
