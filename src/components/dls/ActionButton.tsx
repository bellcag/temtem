import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import closeGlyph from "@/assets/figma/close-icon.svg";

export type ActionButtonVariant = "primary" | "secondary" | "secondaryColored" | "secondaryMono" | "tertiary";
export type ActionButtonSize = "sm" | "md" | "lg";

const SIZE: Record<ActionButtonSize, string> = {
  sm: "h-10 min-w-0 px-4 text-sm leading-[18px]",
  md: "h-11 min-w-0 px-5 text-sm leading-[18px]",
  lg: "h-12 min-w-[240px] px-6 text-base leading-5",
};

/** Buttons/Text Semi-Rounded — no fill, no padding; icon gap is spacing-4. */
const TEXT_SIZE: Record<ActionButtonSize, string> = {
  sm: "min-w-0 px-0 py-0 text-sm leading-[18px]",
  md: "min-w-0 px-0 py-0 text-sm leading-[18px]",
  lg: "min-w-0 px-0 py-0 text-base leading-5",
};

const VARIANT: Record<ActionButtonVariant, string> = {
  primary:
    "bg-purple-600 text-white hover:bg-purple-700 active:bg-purple-800 disabled:bg-grey-100 disabled:text-grey-300",
  secondary:
    "border border-grey-200 bg-white text-black hover:bg-grey-50 active:bg-grey-100 disabled:border-grey-100 disabled:text-grey-300",
  /** Buttons/Text Semi-Rounded · Type Secondary (Colored). Purple/300 stroke, Purple/600 label. */
  secondaryColored:
    "h-9 gap-1.5 rounded-[var(--radius-md)] border border-purple-300 bg-grey-25 px-3 text-purple-600 hover:bg-purple-100 hover:text-purple-500 disabled:border-grey-100 disabled:text-grey-300",
  secondaryMono:
    "border border-grey-300 bg-white text-grey-700 hover:bg-grey-50 disabled:border-grey-100 disabled:text-grey-300",
  tertiary:
    "bg-transparent text-purple-600 hover:text-purple-700 disabled:text-grey-300",
};

/**
 * `_Atoms/Projects/CloseButton` Icon=16, as placed on `_Components/Projects/HowItWorksDialog`.
 * 52px hit area, 12px inset, Buttons/Icon Semi-Rounded Secondary Mono sm, Icons/Black/Close 16px.
 */
export const ProjectCloseButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function ProjectCloseButton({ className, type = "button", ...rest }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "group grid size-[52px] shrink-0 place-items-center rounded-[var(--radius-md)]",
        "focus-visible:outline-none",
        className,
      )}
      {...rest}
    >
      <span
        className={cn(
          "grid size-7 place-items-center rounded-[var(--radius-md)] border border-grey-300",
          "bg-[rgba(252,252,252,0.1)] text-grey-700 group-hover:bg-grey-50",
          "group-focus-visible:shadow-[0_0_0_4px_rgba(204,204,204,0.24)]",
        )}
      >
        <ActionButtonIcon src={closeGlyph} className="size-4" />
      </span>
    </button>
  );
});

/** Buttons/Icon Semi-Rounded — Type Tertiary (Mono), Size sm. 28px, no fill, 16px icon sits in a 6px inset. */
export const IconSemiMonoButton = forwardRef<
  HTMLButtonElement,
  { children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>
>(function IconSemiMonoButton({ className, children, type = "button", ...rest }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-[var(--radius-md)] text-grey-700 hover:bg-grey-50",
        "focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_rgba(158,119,237,0.24)]",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
});

/** Buttons/Icon Full-Rounded — Type Primary (Inverse), Size md. White circle, 20px icon, shadow from the placed instance. */
export const IconFullRoundedButton = forwardRef<
  HTMLButtonElement,
  { children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>
>(function IconFullRoundedButton({ className, children, type = "button", ...rest }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full bg-white text-purple-600 shadow-[0_6px_20px_rgba(18,18,18,0.08)] hover:bg-purple-200",
        "focus-visible:outline-none focus-visible:shadow-[0_6px_20px_rgba(18,18,18,0.08),0_0_0_4px_rgba(158,119,237,0.24)]",
        className,
      )}
      {...rest}
    >
      <span className="pointer-events-none grid size-5 place-items-center [&_svg]:size-5">{children}</span>
    </button>
  );
});

/** 👻 Iconography glyph on a DLS button — inherits the label colour. */
export function ActionButtonIcon({
  src,
  className,
}: {
  src: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-4 shrink-0 bg-current", className)}
      style={{
        WebkitMaskImage: `url("${src}")`,
        maskImage: `url("${src}")`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}

/** Buttons/Text Semi-Rounded · Type Tertiary (Colored) · Size sm. Icon only, no label. */
export const TextSemiIconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function TextSemiIconButton({ className, children, type = "button", ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex shrink-0 items-center justify-center text-purple-600 hover:text-purple-500 disabled:text-grey-400",
          "focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_rgba(158,119,237,0.24)]",
          className,
        )}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

/** Buttons/Icon Semi-Rounded, filled. The purple square stays: 36px, radius-md. */
export const IconSemiPrimaryButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function IconSemiPrimaryButton({ className, children, type = "button", ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "ml-auto grid size-9 shrink-0 place-items-center rounded-[var(--radius-md)] bg-purple-600 text-white disabled:bg-grey-100 disabled:text-grey-400",
          className,
        )}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

export function ActionButton({
  variant = "primary",
  size = "md",
  iconStart,
  iconEnd,
  className,
  children,
  type = "button",
  ...rest
}: {
  variant?: ActionButtonVariant;
  size?: ActionButtonSize;
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const text = variant === "tertiary";
  const colored = variant === "secondaryColored";
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center font-bold",
        text ? "gap-1" : colored ? "" : "gap-3 rounded-[var(--radius-sm)]",
        "focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-purple-600)]",
        text ? TEXT_SIZE[size] : colored ? "text-sm leading-[18px]" : SIZE[size],
        VARIANT[variant],
        className,
      )}
      {...rest}
    >
      {iconStart}
      {children}
      {iconEnd}
    </button>
  );
}
