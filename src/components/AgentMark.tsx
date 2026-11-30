/** Ariadne's mark: a thread finding its way out of a labyrinth. Original artwork. */
export function AgentMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#cc0000" />
      <path
        d="M16 16 m0 -2.5 a2.5 2.5 0 1 1 -2.5 2.5 a5 5 0 1 1 5 5 a7.5 7.5 0 1 1 7.5 -7.5"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Chiron's agent mark for the optional vendor view. Original artwork, monochrome. */
export function ChironMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#1f1f1f" />
      <circle cx="16" cy="16" r="9" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="40 17" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3.2" fill="#fff" />
    </svg>
  );
}
