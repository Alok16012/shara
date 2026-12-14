// Brand logo for SARA777: yellow circle + black top bar + "Sara" + "777"

/** Crisp vector Sara777 logo matching the brand mark. */
export function SaraLogoSvg({ width = 120 }: { width?: number }) {
  const height = Math.round(width * 0.72);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 220 158"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="select-none shrink-0"
      aria-label="Sara 777"
    >
      {/* Yellow-gold circle behind "Sa" */}
      <circle cx="64" cy="72" r="56" fill="#F5A800" />
      {/* Top black horizontal bar */}
      <rect x="42" y="34" width="166" height="6.5" rx="3.25" fill="#111111" />
      {/* "Sara" wordmark */}
      <text
        x="40"
        y="99"
        fill="#111111"
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fontWeight="600"
        fontSize="66"
        letterSpacing="-1.5"
      >
        Sara
      </text>
      {/* "777" below right */}
      <text
        x="128"
        y="148"
        fill="#111111"
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="42"
        letterSpacing="1"
      >
        777
      </text>
    </svg>
  );
}

export function QuizLogo({ px, className = "" }: { px: number; className?: string }) {
  return (
    <div className={`inline-flex items-center justify-center bg-white rounded-2xl p-2 shadow-md border border-[#ece5d3] ${className}`}>
      <SaraLogoSvg width={Math.max(72, px)} />
    </div>
  );
}

/** `size` scales the logo across splash, auth and drawer. */
export function Logo({ size = 44, boxed = false }: { size?: number; boxed?: boolean; quiz?: boolean }) {
  const w = boxed ? Math.max(96, Math.round(size * 2.4)) : Math.max(88, Math.round(size * 2.2));
  return <SaraLogoSvg width={w} />;
}

/** Compact one-line wordmark for headers. */
export function Wordmark({ size = 20 }: { name?: string; size?: number; quiz?: boolean }) {
  return (
    <span className="inline-flex items-center shrink-0">
      <SaraLogoSvg width={Math.round(size * 3.1)} />
    </span>
  );
}
