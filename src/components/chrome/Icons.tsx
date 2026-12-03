/**
 * Hand-drawn interface marks. Thin uneven ink strokes run through the ink-rough filter.
 * Never generic icon-library glyphs (docs/04 section 13).
 */

import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 28, children, ...rest }: P & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...rest}
    >
      <g filter="url(#ink-rough)">{children}</g>
    </svg>
  );
}

export function LanternMark(p: P) {
  return (
    <Base {...p}>
      <path d="M13 5.5c0-1.4 1.3-2.3 3-2.3s3 .9 3 2.3" />
      <path d="M11.2 8.2h9.6l-1 2.1H12.2z" />
      <path d="M12.3 10.4c-.9 3.3-1 8.6.2 12.5h7c1.2-3.9 1.1-9.2.2-12.5" />
      <path d="M11 23.1h10l-.8 2.6h-8.4z" />
      <path d="M16 13.4c1.6 1.9 1.9 3.6 1 5.1-.6 1-1.4 1.3-2 1.2-1-.2-1.6-1.3-1.2-2.6.3-1 1-1.6 1.3-2.4" fill="var(--lantern-gold)" stroke="var(--lantern-gold)" strokeWidth={0.6} />
    </Base>
  );
}

export function HushMark({ muted, ...p }: P & { muted?: boolean }) {
  return (
    <Base {...p}>
      <path d="M6.5 13.2h3.8l5.6-4.6v14.8l-5.6-4.6H6.5z" />
      {muted ? (
        <path d="M20 12.5l6 7M26 12.5l-6 7" />
      ) : (
        <>
          <path d="M19.4 12.4c1.5 1.9 1.5 5.3 0 7.2" />
          <path d="M22.6 9.6c3 3.4 3 9.4 0 12.8" opacity={0.7} />
        </>
      )}
    </Base>
  );
}

export function ClearSightMark({ on, ...p }: P & { on?: boolean }) {
  return (
    <Base {...p}>
      <path d="M3.8 16.2c3.4-5.4 7.5-8 12.2-8s8.8 2.6 12.2 8c-3.4 5.2-7.5 7.8-12.2 7.8s-8.8-2.6-12.2-7.8z" />
      <circle cx="16" cy="16" r={on ? 4.2 : 3.2} fill={on ? "currentColor" : "none"} />
      {on && <path d="M16 3.5v2.4M8 6l1.3 2M24 6l-1.3 2" opacity={0.7} />}
    </Base>
  );
}

export function HourglassMark(p: P) {
  return (
    <Base {...p}>
      <path d="M9.5 4.5h13M9.5 27.5h13" />
      <path d="M11 4.8c0 5.2 2.4 8 5 11.2-2.6 3.2-5 6-5 11.2M21 4.8c0 5.2-2.4 8-5 11.2 2.6 3.2 5 6 5 11.2" />
      <path d="M13.2 24.6c1-1.4 1.8-2 2.8-2s1.8.6 2.8 2z" fill="currentColor" opacity={0.6} />
    </Base>
  );
}

export function QuillMark(p: P) {
  return (
    <Base {...p}>
      <path d="M26.5 4.5C17 6.7 11.2 13.8 8.4 23.8" />
      <path d="M26.5 4.5c-1 6.4-5.2 12.3-12.6 15.3M19.6 9.4l-5.4.6M23 9.8l-4.8 4.6" />
      <path d="M8.4 23.8l-2.4 3.8" />
      <path d="M4.5 28.2h9" opacity={0.6} />
    </Base>
  );
}

export function KeyMark(p: P) {
  return (
    <Base {...p}>
      <circle cx="9.5" cy="16" r="4.6" />
      <circle cx="9.5" cy="16" r="1.6" />
      <path d="M14.1 16h13.4M24.2 16v3.6M21.2 16v2.6" />
    </Base>
  );
}

export function SealMark(p: P) {
  return (
    <Base {...p}>
      <path d="M16 4.6c2 1.3 3.2.2 5 1.6 1.7 1.3.9 3 2.5 4.6 1.5 1.6 3.3 1.3 3.5 3.6.2 2.2-1.6 2.6-1.8 4.8-.2 2.2 1.3 3.4-.1 5.2-1.4 1.7-3.1.8-4.9 2-1.8 1.3-1.9 3.1-4.2 3.1s-2.4-1.8-4.2-3.1c-1.8-1.2-3.5-.3-4.9-2-1.4-1.8.1-3-.1-5.2-.2-2.2-2-2.6-1.8-4.8.2-2.3 2-2 3.5-3.6 1.6-1.6.8-3.3 2.5-4.6 1.8-1.4 3-.3 5-1.6z" />
      <path d="M11.8 16.2c1.4-2.6 2.8-3.9 4.2-3.9s2.8 1.3 4.2 3.9c-1.4 2.6-2.8 3.9-4.2 3.9s-2.8-1.3-4.2-3.9z" />
    </Base>
  );
}

export function EmberMark(p: P) {
  return (
    <svg width={p.size ?? 10} height={p.size ?? 10} viewBox="0 0 10 10" aria-hidden {...p}>
      <circle cx="5" cy="5" r="4.2" fill="var(--ember)" opacity="0.25" />
      <circle cx="5" cy="5" r="2" fill="var(--ember)" />
      <circle cx="4.4" cy="4.4" r="0.8" fill="var(--lantern-gold)" />
    </svg>
  );
}

export function FlameMark(p: P) {
  return (
    <Base {...p}>
      <path
        d="M16 4.5c3.8 4.4 6.6 8.4 6.6 12.6 0 4.4-3 7.6-6.6 7.6s-6.6-3.2-6.6-7.6c0-2.6 1.3-4.6 2.8-6.2.2 2 1 3.2 2.2 3.6-.4-3.6.4-6.9 1.6-10z"
        fill="var(--lantern-gold)"
        fillOpacity={0.35}
      />
      <path d="M16 15.5c1.6 1.8 2.4 3.3 2.4 4.6 0 1.6-1.1 2.6-2.4 2.6s-2.4-1-2.4-2.6c0-1.3.8-2.8 2.4-4.6z" fill="var(--lantern-gold)" />
    </Base>
  );
}

export function RibbonMark({ filled, ...p }: P & { filled?: boolean }) {
  return (
    <Base {...p}>
      <path
        d="M10 3.5h12v24.2l-6-4.8-6 4.8z"
        fill={filled ? "var(--rubric-red)" : "none"}
        stroke={filled ? "var(--rubric-red)" : "currentColor"}
      />
      {filled && <path d="M12.5 7.5h7" stroke="var(--parchment)" opacity={0.5} />}
    </Base>
  );
}

export function DoorPointer(p: P) {
  return (
    <Base {...p}>
      <path d="M4.5 16.2c6.4-.4 13.6-.5 21.5-.2" />
      <path d="M20.5 11c2 2.2 3.7 3.9 5.5 5-1.9 1.2-3.6 2.9-5.6 5.2" />
      <path d="M5.2 13.4l-1 2.8 1 2.6" opacity={0.6} />
    </Base>
  );
}

export function CompassMark(p: P) {
  return (
    <Base {...p}>
      <circle cx="16" cy="16" r="11.5" />
      <path d="M16 3.8l2.4 12.2L16 28.2l-2.4-12.2zM3.8 16l12.2-2.4L28.2 16l-12.2 2.4z" />
      <path d="M16 3.8l2.4 12.2L16 16z" fill="currentColor" />
    </Base>
  );
}

export function BookMark(p: P) {
  return (
    <Base {...p}>
      <path d="M3.5 8.5c4.6-1.5 8.8-1 12.5 1.6 3.7-2.6 7.9-3.1 12.5-1.6v15.6c-4.6-1.5-8.8-1-12.5 1.6-3.7-2.6-7.9-3.1-12.5-1.6z" />
      <path d="M16 10.1v15.6" />
      <path d="M7 12.4c2.2-.4 4.2-.2 6 .6M7 15.6c2.2-.4 4.2-.2 6 .6M19 13c1.8-.8 3.8-1 6-.6M19 16.2c1.8-.8 3.8-1 6-.6" opacity={0.6} />
    </Base>
  );
}
