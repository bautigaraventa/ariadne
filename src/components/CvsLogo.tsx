/**
 * CVS Health wordmark redrawn as SVG: red heart + heavy red "CVS" on the first
 * line, black "Health" with ® below. Redrawn on purpose: the original logo file
 * from the screenshot set is never shipped with the demo. `textLength` keeps the
 * proportions identical whatever sans-serif the machine has.
 */
export function CvsLogo({ height = 40, mono = false }: { height?: number; mono?: boolean }) {
  const red = mono ? 'currentColor' : '#cc0000';
  const ink = mono ? 'currentColor' : '#111111';
  return (
    <svg height={height} viewBox="0 0 175 94" role="img" aria-label="CVS Health">
      <path
        d="M24 42 C24 42 3 29 3 15 C3 8 8 3 14.5 3 C19 3 22.5 5.5 24 9 C25.5 5.5 29 3 33.5 3 C40 3 45 8 45 15 C45 29 24 42 24 42 Z"
        fill={red}
      />
      <text
        x="48"
        y="40"
        fontFamily="'Arial Black', 'Helvetica Neue', Arial, sans-serif"
        fontWeight="900"
        fontSize="44"
        fill={red}
        textLength="122"
        lengthAdjust="spacingAndGlyphs"
      >
        CVS
      </text>
      <text
        x="3"
        y="86"
        fontFamily="'Helvetica Neue', Helvetica, Arial, sans-serif"
        fontSize="46"
        fill={ink}
        textLength="150"
        lengthAdjust="spacingAndGlyphs"
      >
        Health
      </text>
      <g transform="translate(163 80)" fill="none" stroke={ink} strokeWidth="1.3">
        <circle r="5.5" />
        <text x="-2.6" y="2.6" fontSize="7.5" fontFamily="Arial, sans-serif" fill={ink} stroke="none" fontWeight="700">
          R
        </text>
      </g>
    </svg>
  );
}
