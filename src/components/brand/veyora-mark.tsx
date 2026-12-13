import type { SVGProps } from "react";

// Geometry lives here once. The V's right arm and the A's left arm share the
// same slope (dx/dy = 0.525), so they sit parallel with an even gap.
export const MARK_VIEWBOX = "0 0 102 64";

export const V_PATH = "M4.8 8 H11.2 L30 43.8 L48.8 8 H55.2 L30 56 Z";

// Outline plus the triangular counter above the crossbar (use fill-rule evenodd).
export const A_PATH =
  "M39 56 L64.2 8 H72.2 L97.4 56 H91 L83.49 41.7 H52.91 L45.4 56 Z " +
  "M68.2 12.57 L80.5 36 H55.9 Z";

export function VeyoraMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      fill="currentColor"
      role="img"
      aria-label="VEYORA"
      {...props}
    >
      <path d={V_PATH} />
      <path d={A_PATH} fillRule="evenodd" />
    </svg>
  );
}