"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ensureSession } from "@/lib/supabase/client";

/** Silently issues an anonymous identity so votes and levels work with no signup. */
export function AuthBootstrap() {
  const params = useSearchParams();
  const router = useRouter();
  const authError = params.get("auth_error");

  useEffect(() => {
    ensureSession().catch((err) => console.warn("Anonymous sign-in unavailable:", err?.message));
  }, []);

  // The OAuth callback reports failures by redirecting here with a reason.
  // Show it once, then strip it so a refresh does not repeat the toast.
  useEffect(() => {
    if (!authError) return;
    toast.error(`Sign-in failed: ${authError}`);
    const url = new URL(window.location.href);
    url.searchParams.delete("auth_error");
    router.replace(url.pathname + url.search, { scroll: false });
  }, [authError, router]);

  return null;
}
