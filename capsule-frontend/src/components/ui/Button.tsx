"use client";

import { motion } from "framer-motion";
import Link from "next/link";

type Variant = "primary" | "secondary" | "ghost" | "outline";

const styles: Record<Variant, string> = {
  primary: "btn-primary px-6 py-3 text-sm",
  secondary: "btn-secondary px-6 py-3 text-sm",
  ghost: "text-[#541A1A] hover:bg-[#DCC3AA]/40 px-4 py-2 rounded-full text-sm font-medium",
  outline:
    "border-2 border-[#810B38] text-[#810B38] bg-white/80 px-6 py-3 rounded-full text-sm font-semibold hover:bg-white transition-all hover:-translate-y-0.5",
};

export function Button({
  children,
  variant = "primary",
  className = "",
  href,
  onClick,
  disabled,
  type = "button",
}: {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const cls = `${styles[variant]} ${className} disabled:opacity-50 disabled:cursor-not-allowed`;

  if (href) {
    return (
      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
        <Link href={href} className={`inline-block ${cls}`}>
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={cls}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </motion.button>
  );
}
