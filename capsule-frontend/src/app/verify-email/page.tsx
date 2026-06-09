"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

function VerifyEmailContent() {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const resend = async () => {
    if (!email) {
      setMessage("Enter your email on the register page first.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setMessage("Supabase is not configured.");
      return;
    }
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);
    setMessage(error ? error.message : "Verification email sent — check your inbox.");
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="glass-card rounded-3xl p-8 sm:p-10 text-center">
        <p className="text-4xl" aria-hidden>
          ✉️
        </p>
        <h1 className="mt-4 text-2xl font-bold text-[#541A1A]">Verify your email</h1>
        <p className="mt-3 text-sm text-[#541A1A]/70 leading-relaxed">
          We sent a confirmation link to{" "}
          {email ? <strong>{email}</strong> : "your email"}. Click it to activate your account
          before opening the dashboard.
        </p>
        {params.get("error") && (
          <p className="mt-4 text-sm text-[#810B38]">Confirmation link expired or invalid.</p>
        )}
        {message && <p className="mt-4 text-sm text-[#541B38]">{message}</p>}
        <div className="mt-8 flex flex-col gap-3">
          <Button variant="primary" className="w-full" disabled={loading} onClick={resend}>
            {loading ? "Sending…" : "Resend verification email"}
          </Button>
          <Link href="/login" className="text-sm font-semibold text-[#810B38] hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<p className="text-center text-muted">Loading…</p>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
