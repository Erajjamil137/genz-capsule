"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/config";
import { clearToken, getToken } from "@/lib/api";

async function isSignedIn(): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return false;
    const { data } = await supabase.auth.getUser();
    return Boolean(data.user?.email_confirmed_at);
  }
  return Boolean(getToken());
}

export function AuthNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const sync = async () => {
      const ok = await isSignedIn();
      if (!cancelled) {
        setSignedIn(ok);
        setReady(true);
      }
    };

    sync();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange(() => {
          sync();
        });
        return () => {
          cancelled = true;
          subscription.unsubscribe();
        };
      }
    }

    const onStorage = () => sync();
    window.addEventListener("storage", onStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", onStorage);
    };
  }, [pathname]);

  const logout = async () => {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseBrowserClient();
      await supabase?.auth.signOut();
    }
    clearToken();
    setSignedIn(false);
    router.push("/login");
    router.refresh();
  };

  if (!ready) {
    return <div className="h-5 w-24" aria-hidden />;
  }

  return (
    <div className="flex gap-6 text-sm font-semibold text-body items-center">
      {signedIn ? (
        <>
          <Link href="/dashboard" className="hover:text-accent transition-colors">
            Dashboard
          </Link>
          <button
            type="button"
            onClick={logout}
            className="hover:text-accent transition-colors"
          >
            Log out
          </button>
        </>
      ) : (
        <>
          <Link href="/login" className="hover:text-accent transition-colors">
            Log in
          </Link>
          <Link href="/register" className="hover:text-accent transition-colors">
            Register
          </Link>
        </>
      )}
    </div>
  );
}
