"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";
import { setToken } from "@/lib/api";
import { Button } from "@/components/ui/Button";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setError("Auth is not available.");
        return;
      }
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      if (!data.user?.email_confirmed_at) {
        await supabase.auth.signOut();
        router.push(`/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`);
        return;
      }
      router.push(next);
      router.refresh();
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setToken(data.token);
      router.push(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="glass-card rounded-3xl p-8 sm:p-10">
        <h1 className="text-2xl font-bold text-[#541A1A]">Welcome back</h1>
        <p className="mt-2 text-sm text-[#541A1A]/65">Log in to your capsule</p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full rounded-2xl border border-[#DCC3AA] bg-white/80 px-4 py-3 text-[#541A1A] focus:border-[#810B38] focus:outline-none focus:ring-2 focus:ring-[#810B38]/15"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-2xl border border-[#DCC3AA] bg-white/80 px-4 py-3 text-[#541A1A] focus:border-[#810B38] focus:outline-none focus:ring-2 focus:ring-[#810B38]/15"
          />
          {error && <p className="text-sm text-[#810B38]">{error}</p>}
          <Button type="submit" variant="primary" className="w-full">
            Log in
          </Button>
        </form>
        <p className="mt-6 text-sm text-[#541A1A]/60 text-center">
          No account?{" "}
          <Link href="/register" className="text-[#810B38] font-medium hover:underline">
            Register
          </Link>
        </p>
        <p className="mt-4 text-xs text-center text-[#541A1A]/40">
          Demo: demo@capsule.app / demo1234
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="text-center text-muted">Loading…</p>}>
      <LoginForm />
    </Suspense>
  );
}
