import type { ReactNode } from "react";
import crossIcon from "@/assets/figma/cross-solid-error.svg";

/** `_Components/Projects/CheckBanner` (6817:25399). One point is Body=Paragraph, more than one is Body=Bullets. */
export function V55CheckBanner({ title, points, whatToDo }: { title: string; points: string[]; whatToDo: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-[var(--radius-xl)] border border-grey-200 bg-grey-50 px-6 py-4 text-base leading-5 text-grey-700 tablet:flex-row tablet:gap-4">
      <img src={crossIcon} alt="" width={24} height={24} className="size-6 shrink-0" />
      <div className="flex w-full min-w-0 flex-col gap-4 tablet:flex-1">
        <div className="flex flex-col gap-1">
          <p className="font-bold">{title}</p>
          {points.length > 1 ? (
            <ul>
              {points.map((point) => (
                <li key={point} className="before:content-['•_']">
                  {point}
                </li>
              ))}
            </ul>
          ) : (
            <p>{points[0]}</p>
          )}
        </div>
        <p>
          <span className="font-bold">What to do:</span> {whatToDo}
        </p>
      </div>
    </div>
  );
}
