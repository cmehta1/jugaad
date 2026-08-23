"use client";

import { useEffect } from "react";
import { ensureSession } from "@/lib/supabase/client";

/** Silently issues an anonymous identity so votes and levels work with no signup. */
export function AuthBootstrap() {
  useEffect(() => {
    ensureSession().catch((err) => console.warn("Anonymous sign-in unavailable:", err?.message));
  }, []);
  return null;
}
