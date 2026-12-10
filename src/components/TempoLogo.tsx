/**
 * TeMPo wordmark for the chat sidebar header.
 * Slot size matches the Navigation Header logo: 130×35.
 * Mark is three tempo bars on Purple/600; the name is Lato Bold in Base/Black.
 */
export function TempoLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 130 35"
      width={130}
      height={35}
      role="img"
      aria-label="TeMPo"
      className={className}
    >
      <title>TeMPo</title>
      <rect x="0" y="3.5" width="28" height="28" rx="8" fill="#7A35B0" />
      <rect x="6.5" y="17.5" width="3" height="8" rx="1.5" fill="#FFFFFF" />
      <rect x="12.5" y="10.5" width="3" height="15" rx="1.5" fill="#FFFFFF" />
      <rect x="18.5" y="14" width="3" height="11.5" rx="1.5" fill="#FFFFFF" />
      <text
        x="38"
        y="24"
        fill="#121212"
        fontFamily="Lato, sans-serif"
        fontWeight="700"
        fontSize="18"
      >
        TeMPo
      </text>
    </svg>
  );
}
