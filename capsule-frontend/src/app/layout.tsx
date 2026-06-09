import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { PageDecor } from "@/components/decor/PageDecor";
import { AuthNav } from "@/components/layout/AuthNav";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Gen-Z Capsule — Weekly memory scrapbook",
  description:
    "A playful social memory capsule. Drop memories privately, unlock together at week end.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} h-full`} style={{ colorScheme: "light" }}>
      <body className="min-h-full antialiased bg-[#F1E2D1] text-[#541A1A]">
        <PageDecor variant="subtle" />
        <nav className="sticky top-0 z-40 border-b border-[#DCC3AA] bg-[#F1E2D1]/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
            <Link href="/" className="text-lg font-bold text-body tracking-tight">
              Gen-Z <span className="text-accent">Capsule</span>
            </Link>
            <AuthNav />
          </div>
        </nav>
        <main className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
      </body>
    </html>
  );
}
