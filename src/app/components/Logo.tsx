// Brand logo for SARA777: gold emblem on warm amber theme.

import { QUIZ_APP_NAME, QUIZ_LOGO, getCachedQuizMode } from "../lib/brand";

const GOLD = "linear-gradient(180deg,#fff6d0 0%,#f7d774 30%,#e5ad3e 60%,#b9781a 85%,#f3cf6b 100%)";
const goldText: React.CSSProperties = {
  backgroundImage: GOLD,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  filter: "drop-shadow(0 2px 2px rgba(0,0,0,.45))",
};

/** SARA777 square logo. `px` = rendered width/height. */
export function QuizLogo({ px, className = "" }: { px: number; className?: string }) {
  return (
    <img
      src={QUIZ_LOGO}
      alt={QUIZ_APP_NAME}
      width={px}
      height={px}
      className={`select-none object-cover shadow-2xl drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)] border border-[#f5c542]/30 ${className}`}
      style={{ width: px, height: px, borderRadius: "22%" }}
    />
  );
}

/** `size` scales the logo; shows the SARA777 logo across splash, auth and headers. */
export function Logo({ size = 44, boxed = false, quiz }: { size?: number; boxed?: boolean; quiz?: boolean }) {
  const isQuiz = quiz !== undefined ? quiz : getCachedQuizMode();
  if (isQuiz || boxed) {
    const px = boxed ? Math.max(72, Math.round(size * 3.2)) : Math.max(64, Math.round(size * 3.4));
    return <QuizLogo px={px} />;
  }
  return (
    <div className="flex flex-col items-center leading-none select-none" style={{ gap: size * 0.14 }}>
      <QuizLogo px={Math.round(size * 1.9)} />
      <span
        style={{
          ...goldText,
          fontFamily: "var(--font-cinzel)",
          fontWeight: 900,
          fontSize: size * 0.72,
          letterSpacing: size * 0.04,
          lineHeight: 1.1,
        }}
      >
        SARA777
      </span>
    </div>
  );
}

/** One-line wordmark for headers: SARA777 icon + gold wordmark. */
export function Wordmark({ name, size = 20 }: { name: string; size?: number; quiz?: boolean }) {
  const displayName = name.trim() || QUIZ_APP_NAME;
  return (
    <span className="flex items-center gap-2 truncate" style={{ fontSize: size }}>
      <img
        src={QUIZ_LOGO}
        alt={displayName}
        width={size * 1.6}
        height={size * 1.6}
        className="select-none object-cover shrink-0 border border-[#f5c542]/30"
        style={{ width: size * 1.6, height: size * 1.6, borderRadius: "22%" }}
      />
      <span
        className="truncate font-extrabold tracking-wide"
        style={{
          ...goldText,
          fontFamily: "var(--font-cinzel)",
          fontWeight: 900,
        }}
      >
        {displayName.toUpperCase()}
      </span>
    </span>
  );
}
