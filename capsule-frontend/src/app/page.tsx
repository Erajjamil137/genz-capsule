"use client";

import { motion } from "framer-motion";
import { PageDecor } from "@/components/decor/PageDecor";
import { Button } from "@/components/ui/Button";
import { FeatureDoodle, DoodleStar } from "@/components/decor/DoodleSprites";

const features = [
  {
    title: "Private all week",
    desc: "Only you see your drops until the capsule unlocks together.",
    doodle: "lock" as const,
  },
  {
    title: "AI scrapbook",
    desc: "Moods, colors, and stories woven into a cinematic reveal.",
    doodle: "sparkle" as const,
  },
  {
    title: "Download memories",
    desc: "Export your mood board as PNG, PDF, or a ZIP archive.",
    doodle: "download" as const,
  },
];

const previewItems = [
  { label: "Midnight playlist", doodle: "🎵" },
  { label: "Blurry sunset", doodle: "🌅" },
  { label: "That one tweet", doodle: "💬" },
  { label: "3am coffee", doodle: "☕" },
];

export default function HomePage() {
  return (
    <div className="relative min-h-[80vh] bg-[#F1E2D1]">
      <PageDecor variant="home" />

      <section className="relative z-10 grid gap-12 lg:grid-cols-2 lg:items-center pt-4 pb-16">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm font-semibold text-accent"
          >
            Your squad&apos;s weekly time capsule
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-3 text-4xl sm:text-5xl lg:text-6xl font-bold text-body leading-[1.1]"
          >
            Collect the chaos.
            <br />
            <span className="text-accent">Reveal the story.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-6 text-lg text-body font-medium max-w-lg leading-relaxed opacity-90"
          >
            Dump tweets, songs, photos, and late-night thoughts into a shared capsule.
            Nobody peeks until the week ends — then AI turns it into something beautiful.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 flex flex-wrap gap-4"
          >
            <Button href="/register" variant="primary">
              Get started free
            </Button>
            <Button href="/login" variant="outline">
              I have an account
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25 }}
          className="glass-card rounded-[2rem] p-6 sm:p-8 relative overflow-hidden"
        >
          <div
            className="absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-20"
            style={{ background: "#810B38" }}
          />
          <p className="text-sm font-semibold text-accent relative">This week in your capsule</p>
          <div className="mt-4 grid grid-cols-2 gap-3 relative">
            {previewItems.map((item, i) => (
              <motion.div
                key={item.label}
                whileHover={{ y: -4, scale: 1.02 }}
                className="rounded-2xl bg-white p-4 text-sm font-medium text-body shadow-sm border border-[#DCC3AA]"
                style={{ rotate: i % 2 === 0 ? -2 : 2 }}
              >
                {item.label}
              </motion.div>
            ))}
          </div>
          <p className="mt-6 text-xs font-medium text-muted text-center relative">
            Locks automatically at week end — no spoilers
          </p>
          <div className="absolute bottom-4 right-4 opacity-80">
            <DoodleStar size={28} />
          </div>
        </motion.div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3 relative z-10 pb-8">
        {features.map((f, i) => (
          <motion.article
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ y: -6 }}
            className="glass-card rounded-3xl p-6 transition-shadow hover:shadow-[var(--shadow-lift)]"
          >
            <FeatureDoodle type={f.doodle} />
            <h3 className="mt-4 text-lg font-semibold text-body">{f.title}</h3>
            <p className="mt-2 text-sm text-muted leading-relaxed">{f.desc}</p>
          </motion.article>
        ))}
      </section>
    </div>
  );
}
