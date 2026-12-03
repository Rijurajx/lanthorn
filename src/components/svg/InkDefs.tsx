/**
 * Shared SVG filters and patterns, mounted once. Everything hand-made is drawn through these:
 * ink wobble, parchment fibre, hatching, motion-blurred walkers, halftone and the Plate duotone.
 */
export function InkDefs() {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute", width: 0, height: 0 }} focusable="false">
      <defs>
        {/* Slight hand wobble on strokes */}
        <filter id="ink-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="ink-rough-strong" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="8" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" />
        </filter>

        {/* Parchment fibre and creases, multiplied over the fill */}
        <filter id="parchment" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="4" seed="11" result="fib" />
          <feColorMatrix
            in="fib"
            type="matrix"
            values="0 0 0 0 0.36  0 0 0 0 0.27  0 0 0 0 0.16  0 0 0 0.55 -0.12"
            result="tint"
          />
          <feComposite in="tint" in2="SourceGraphic" operator="in" result="tintIn" />
          <feBlend in="SourceGraphic" in2="tintIn" mode="multiply" />
        </filter>

        {/* Blurred walkers on the spiral */}
        <filter id="walker-blur" x="-60%" y="-30%" width="220%" height="160%">
          <feGaussianBlur stdDeviation="2.6 0.9" />
        </filter>
        <filter id="soft-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" />
        </filter>

        {/* Plate treatment: desaturate and warm-tint toward ink brown and parchment */}
        <filter id="plate-duotone" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.18 0.91" />
            <feFuncG type="table" tableValues="0.14 0.86" />
            <feFuncB type="table" tableValues="0.09 0.76" />
          </feComponentTransfer>
          <feComponentTransfer>
            <feFuncR type="gamma" exponent="1.15" amplitude="1" offset="0" />
            <feFuncG type="gamma" exponent="1.15" amplitude="1" offset="0" />
            <feFuncB type="gamma" exponent="1.15" amplitude="1" offset="0" />
          </feComponentTransfer>
        </filter>

        {/* Hatching */}
        <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth="1" />
        </pattern>
        <pattern id="hatch-fine" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-52)">
          <line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" strokeWidth="0.6" />
        </pattern>
        <pattern id="crosshatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <path d="M0 0V8M0 0H8" stroke="currentColor" strokeWidth="0.7" fill="none" />
        </pattern>
        <pattern id="halftone" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <circle cx="2.5" cy="2.5" r="1.05" fill="currentColor" />
        </pattern>
      </defs>
    </svg>
  );
}
