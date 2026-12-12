/** The brand's bubble "o" used as decoration: a ring or a solid shape with one square corner. Always gold. */
export function Bubble({
  size,
  solid = false,
  className = "",
  style,
  opacity,
  strokeWidth = 118,
}: {
  size: number;
  solid?: boolean;
  className?: string;
  style?: React.CSSProperties;
  opacity?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-260 -260 520 520"
      aria-hidden="true"
      className={`pointer-events-none flex-none ${className}`}
      style={style}
      opacity={opacity}
    >
      {solid ? (
        <path d="M-260 0 A260 260 0 1 1 0 260 L-260 260 Z" fill="#FFC400" />
      ) : (
        <path
          d="M-201 0 A201 201 0 1 1 0 201 L-201 201 Z"
          fill="none"
          stroke="#FFC400"
          strokeWidth={strokeWidth}
          strokeLinejoin="miter"
        />
      )}
    </svg>
  );
}

/** The rounded shape with one square corner, as a class: for icon tiles, step dots and chips. */
export const bubbleShape = "rounded-[50%_50%_50%_0]";
/** The same shape for wider things such as chips and search boxes. */
export const bubbleChip = "rounded-[20px_20px_20px_0]";

/** The gold bubble with a black tick, used for the points in the sign-in and sign-up panels. */
export function BubbleCheck({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="-260 -260 520 520" aria-hidden="true" className={`flex-none ${className}`}>
      <path d="M-260 0 A260 260 0 1 1 0 260 L-260 260 Z" fill="#FFC400" />
      <path d="M-110 10 L-30 90 L120 -70" fill="none" stroke="#0B0B0B" strokeWidth={56} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
