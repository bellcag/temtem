import type { ReactNode } from "react";
import { ActionButtonIcon } from "@/components/dls/ActionButton";
import tickIcon from "@/assets/figma/tick-icon.svg";

/** Inputs & Selections · Checkbox · Size=md. The label is on. The description is off. */
export function DlsCheckbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <span className="relative grid size-4 shrink-0 place-items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer absolute inset-0 cursor-pointer opacity-0"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[var(--radius-sm)] border border-grey-200 bg-white peer-checked:border-purple-600 peer-checked:bg-purple-600 peer-focus-visible:shadow-[0_0_0_4px_rgba(158,119,237,0.24)]"
        />
        <ActionButtonIcon src={tickIcon} className="pointer-events-none relative size-3 text-white opacity-0 peer-checked:opacity-100" />
      </span>
      <span className="text-[14px] leading-[18px] text-black">{children}</span>
    </label>
  );
}
