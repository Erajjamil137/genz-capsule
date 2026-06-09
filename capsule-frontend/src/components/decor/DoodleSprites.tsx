"use client";

import { motion } from "framer-motion";

const stroke = "#541A1A";

/** Kawaii chibi doodles — palette: #810B38 #F1E2D1 #DCC3AA #541A1A */
export function DoodleGirlBob({ className = "", size = 72 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" className={className} aria-hidden>
      <circle cx="40" cy="44" r="22" fill="#DCC3AA" stroke={stroke} strokeWidth="2" />
      <ellipse cx="40" cy="28" rx="24" ry="20" fill="#810B38" stroke={stroke} strokeWidth="2" />
      <circle cx="32" cy="42" r="3" fill={stroke} />
      <circle cx="48" cy="42" r="3" fill={stroke} />
      <path d="M34 50 Q40 54 46 50" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="28" cy="38" r="4" fill="#F1E2D1" opacity="0.6" />
    </svg>
  );
}

export function DoodleBlob({ className = "", size = 56 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <ellipse cx="32" cy="36" rx="26" ry="22" fill="#F1E2D1" stroke={stroke} strokeWidth="2" />
      <circle cx="24" cy="34" r="2.5" fill={stroke} />
      <circle cx="40" cy="34" r="2.5" fill={stroke} />
      <path d="M26 42 Q32 46 38 42" stroke={stroke} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M32 14 Q28 8 32 4 Q36 8 32 14" fill="#810B38" stroke={stroke} strokeWidth="1.5" />
    </svg>
  );
}

export function DoodleStar({ className = "", size = 32 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <path
        d="M16 2 L19 12 L30 12 L21 18 L24 28 L16 22 L8 28 L11 18 L2 12 L13 12 Z"
        fill="#DCC3AA"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DoodleGhost({ className = "", size = 48 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 56" className={className} aria-hidden>
      <path
        d="M24 4 C12 4 6 16 6 28 L6 48 Q12 44 18 48 Q24 52 30 48 Q36 44 42 48 L42 28 C42 16 36 4 24 4 Z"
        fill="#F1E2D1"
        stroke={stroke}
        strokeWidth="2"
      />
      <circle cx="18" cy="26" r="2" fill={stroke} />
      <circle cx="30" cy="26" r="2" fill={stroke} />
      <ellipse cx="24" cy="32" rx="3" ry="2" fill="#810B38" opacity="0.5" />
    </svg>
  );
}

export function DoodleCat({ className = "", size = 52 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" className={className} aria-hidden>
      <circle cx="28" cy="32" r="18" fill="#DCC3AA" stroke={stroke} strokeWidth="2" />
      <path d="M14 18 L18 28 L10 26 Z" fill="#810B38" stroke={stroke} strokeWidth="1.5" />
      <path d="M42 18 L38 28 L46 26 Z" fill="#810B38" stroke={stroke} strokeWidth="1.5" />
      <circle cx="22" cy="30" r="2" fill={stroke} />
      <circle cx="34" cy="30" r="2" fill={stroke} />
      <path d="M24 36 L28 38 L32 36" stroke={stroke} strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function DoodleHeartBubble({ className = "", size = 44 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden>
      <ellipse cx="24" cy="28" rx="18" ry="14" fill="#F1E2D1" stroke={stroke} strokeWidth="2" />
      <path
        d="M24 34 C18 28 12 26 12 22 C12 18 16 16 20 18 C22 14 26 14 28 18 C32 16 36 18 36 22 C36 26 30 28 24 34Z"
        fill="#810B38"
        stroke={stroke}
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function FloatingDoodles() {
  const items = [
    { Comp: DoodleGirlBob, className: "top-24 left-[6%]", delay: 0, size: 80 },
    { Comp: DoodleBlob, className: "top-36 right-[10%]", delay: 0.4, size: 64 },
    { Comp: DoodleGhost, className: "bottom-40 left-[12%]", delay: 0.8, size: 56 },
    { Comp: DoodleCat, className: "bottom-52 right-[14%]", delay: 1.2, size: 60 },
    { Comp: DoodleStar, className: "top-48 left-[42%]", delay: 0.2, size: 36 },
    { Comp: DoodleHeartBubble, className: "bottom-28 right-[38%]", delay: 1, size: 48 },
  ];

  return (
    <>
      {items.map(({ Comp, className, delay, size }, i) => (
        <motion.div
          key={i}
          className={`float-doodle absolute ${className}`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 + delay }}
        >
          <Comp size={size} />
        </motion.div>
      ))}
    </>
  );
}

export function FeatureDoodle({ type }: { type: "lock" | "sparkle" | "download" }) {
  if (type === "lock") return <DoodleGhost size={40} />;
  if (type === "sparkle") return <DoodleStar size={36} />;
  return <DoodleHeartBubble size={40} />;
}
