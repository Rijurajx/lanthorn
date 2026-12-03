/** A small flourish between sections instead of a plain rule. */
export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex justify-center ${className}`}>
      <svg width="132" height="18" viewBox="0 0 132 18" className="text-ink/50">
        <g filter="url(#ink-rough)" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
          <path d="M4 9 H44 C50 9 52 3 58 3 C62 3 64 6 66 9 C68 12 70 15 74 15 C80 15 82 9 88 9 H128" />
          <path d="M58 15 C62 15 64 12 66 9 C68 6 70 3 74 3" />
          <circle cx="66" cy="9" r="1.6" fill="var(--rubric-red)" stroke="none" />
        </g>
      </svg>
    </div>
  );
}
