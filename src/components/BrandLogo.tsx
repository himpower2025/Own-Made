interface BrandMarkProps {
  className?: string;
}

/**
 * Own & Made emblem:
 * Two overlapping gallery frames / paper sheets representing personal
 * keepsakes and handmade works, anchored by a minimalist studio block.
 */
export function BrandMark({ className = 'w-7 h-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="5.5"
        y="9.5"
        width="18"
        height="21"
        rx="1.2"
        stroke="#18181B"
        strokeWidth="1.55"
      />
      <rect
        x="12.5"
        y="5.5"
        width="18"
        height="21"
        rx="1.2"
        fill="#F8F8F6"
        stroke="#18181B"
        strokeWidth="1.55"
      />
      <line
        x1="16"
        y1="11"
        x2="27"
        y2="11"
        stroke="#18181B"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <rect x="16" y="15" width="11" height="7.5" rx="0.6" fill="#243B34" />
    </svg>
  );
}
