"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";
import { setToken } from "@/lib/api";
import { Button } from "@/components/ui/Button";

export default function RegisterPage() {
  const router = useRouter();
  const [display_name, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const normalizedEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setError("Auth is not available.");
        return;
      }
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: { display_name: display_name.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      if (data.session?.user?.email_confirmed_at) {
        router.push("/dashboard");
        router.refresh();
        return;
      }
      router.push(`/verify-email?email=${encodeURIComponent(normalizedEmail)}`);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, password, display_name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setToken(data.token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="glass-card rounded-3xl p-8 sm:p-10">
        <h1 className="text-2xl font-bold text-[#541A1A]">Join the capsule</h1>
        <p className="mt-2 text-sm text-[#541A1A]/65">
          Create your account — you&apos;ll verify your email before accessing the dashboard.
        </p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <input
            required
            value={display_name}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Display name"
            className="w-full rounded-2xl border border-[#DCC3AA] bg-white/80 px-4 py-3 text-[#541A1A] focus:border-[#810B38] focus:outline-none"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full rounded-2xl border border-[#DCC3AA] bg-white/80 px-4 py-3 text-[#541A1A] focus:border-[#810B38] focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 6 characters)"
            className="w-full rounded-2xl border border-[#DCC3AA] bg-white/80 px-4 py-3 text-[#541A1A] focus:border-[#810B38] focus:outline-none"
          />
          {error && <p className="text-sm text-[#810B38]">{error}</p>}
          <Button type="submit" variant="primary" className="w-full">
            Create account
          </Button>
        </form>
        <p className="mt-6 text-sm text-center text-[#541A1A]/60">
          <Link href="/login" className="text-[#810B38] font-medium hover:underline">
            Log in instead
          </Link>
        </p>
      </div>
    </div>
  );
}
