export function themeFromCapsule(theme: string, palette: string[]) {
  const p = palette.length ? palette : ["#810B38", "#DCC3AA", "#541A1A", "#F1E2D1"];
  const grad = `linear-gradient(135deg, ${p.join(", ")})`;

  const presets: Record<string, { bg: string; accent: string; glass: string }> = {
    "chaotic-neon": {
      bg: "from-[#541A1A] via-[#810B38]/90 to-[#541A1A]",
      accent: "text-[#F1E2D1]",
      glass: "bg-[#F1E2D1]/10 border-[#DCC3AA]/40",
    },
    "cozy-warm": {
      bg: "from-[#DCC3AA] via-[#F1E2D1] to-[#DCC3AA]",
      accent: "text-[#541A1A]",
      glass: "bg-white/50 border-[#DCC3AA]",
    },
    "midnight-glitch": {
      bg: "from-[#541A1A] to-[#810B38]",
      accent: "text-[#F1E2D1]",
      glass: "bg-[#810B38]/20 border-[#DCC3AA]/30",
    },
    "dreamy-gradient": {
      bg: "from-[#F1E2D1] via-[#DCC3AA] to-[#F1E2D1]",
      accent: "text-[#810B38]",
      glass: "bg-white/60 border-[#DCC3AA]",
    },
  };

  const preset = presets[theme] ?? presets["dreamy-gradient"];
  return { ...preset, gradient: grad, palette: p };
}
