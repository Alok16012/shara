// Brand logo for Sayra 567: yellow circle + black top bar + "Sayra" + "567"

/** Crisp vector Sayra 567 logo matching the brand mark. */
export function SaraLogoSvg({ width = 120 }: { width?: number }) {
  const height = Math.round(width * 0.72);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 240 164"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="select-none shrink-0"
      aria-label="Sayra 567"
    >
      {/* Yellow-gold circle behind brand */}
      <circle cx="120" cy="82" r="76" fill="#F5B700" />
      {/* "Sayra" wordmark */}
      <text
        x="120"
        y="80"
        textAnchor="middle"
        fill="#111111"
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fontWeight="700"
        fontSize="48"
        letterSpacing="-1"
      >
        Sayra
      </text>
      {/* Middle black divider bar */}
      <rect x="64" y="92" width="112" height="5.5" rx="2.75" fill="#111111" />
      {/* "567" below bar */}
      <text
        x="120"
        y="138"
        textAnchor="middle"
        fill="#111111"
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="42"
        letterSpacing="1.5"
      >
        567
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
