"use client";

import { isSupabaseConfigured } from "@/lib/supabase/client";
import { SignInPanel } from "@/components/sign-in-panel";

/**
 * Shown on /me to anyone who has not identified themselves. Anonymous visitors
 * land here too — they have a session, but nothing that survives a new device.
 */
export function SignInPrompt() {
  const configured = isSupabaseConfigured();

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-5xl" aria-hidden>
        🔐
      </p>
      <h1 className="mt-4 text-3xl">Sign in to see your jugaads</h1>
      <p className="mt-3 text-muted">
        Your submissions, their review status, and the points they have earned — all in one place.
        Sign in so they follow you to your phone.
      </p>

      <div className="mt-7 text-left">
        <SignInPanel next="/me" />
      </div>

      {!configured && (
        <p className="mt-4 text-xs text-muted">
          The site is running in demo mode, so sign-in is switched off.
        </p>
      )}
    </div>
  );
}
