"use client";

import { createBrowserClient } from "@supabase/ssr";

let cached: ReturnType<typeof createBrowserClient> | null = null;

export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && !url.includes("placeholder") && !key.includes("placeholder"));
}

export function supabaseBrowser() {
  if (!cached) {
    cached = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return cached;
}

/**
 * Everyone gets an identity, nobody gets a signup form.
 * Anonymous auth gives us per-person upvotes and levels with zero friction.
 * Enable it at: Supabase -> Authentication -> Sign In / Providers -> Anonymous.
 */
export async function ensureSession() {
  if (!isSupabaseConfigured()) return null;
  const supabase = supabaseBrowser();
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session;
  const { data: signedIn, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return signedIn.session;
}

/**
 * Google sign-in. An anonymous visitor is *upgraded* where possible, so the
 * upvotes they already cast stay theirs; if manual linking is switched off in
 * the Supabase dashboard we fall back to a plain sign-in, which starts a fresh
 * identity. Either way the visitor lands back on the page they left.
 */
export async function signInWithGoogle(next = "/") {
  const supabase = supabaseBrowser();
  const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const options = {
    redirectTo,
    // Refresh tokens only arrive with consent + offline access.
    queryParams: { access_type: "offline", prompt: "consent" },
  };

  const { data: current } = await supabase.auth.getUser();
  if (current.user?.is_anonymous) {
    const { error } = await supabase.auth.linkIdentity({ provider: "google", options });
    if (!error) return;
    // Manual linking disabled, or this Google account is already a user here.
    // Deliberately NOT signing out here: signInWithOAuth replaces the session
    // at the callback anyway, and signing out first means a visitor who backs
    // out on Google's page returns with no session at all — their anonymous
    // identity and every vote marked as theirs, gone, for a sign-in they
    // cancelled.
  }

  const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options });
  if (error) throw error;
}

/**
 * Email sign-in, no password. Supabase mails a link; clicking it lands on
 * /auth/callback exactly like the Google flow does.
 *
 * Needs SMTP configured in Supabase — the built-in sender is rate limited to a
 * couple of messages an hour and is explicitly for testing only.
 */
export async function signInWithEmail(email: string, next = "/") {
  const supabase = supabaseBrowser();
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      shouldCreateUser: true,
    },
  });
  if (error) throw error;
}

export async function signOut() {
  await supabaseBrowser().auth.signOut();
}
