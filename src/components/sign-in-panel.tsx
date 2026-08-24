"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { isSupabaseConfigured, signInWithEmail, signInWithGoogle } from "@/lib/supabase/client";

/** Google's mark, so the button is recognisable at a glance. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="size-4">
      <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.2-.4-4.7H24v8.9h11.8c-.5 2.8-2 5.1-4.4 6.7v5.5h7.1c4.1-3.8 6.6-9.4 6.6-16.4z" />
      <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41.2 15.5 46 24 46z" />
      <path fill="#FBBC05" d="M11.8 28.3c-.4-1.3-.7-2.7-.7-4.3s.3-3 .7-4.3v-5.7H4.5C2.9 17.2 2 20.5 2 24s.9 6.8 2.5 10z" />
      <path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.1 29.9 2 24 2 15.5 2 8.1 6.8 4.5 14l7.3 5.7c1.7-5.2 6.5-9 12.2-9z" />
    </svg>
  );
}

/**
 * Email sign-in is off until custom SMTP is configured. Supabase's built-in
 * mailer allows only a couple of messages an hour project-wide, so the magic
 * link works for the first visitor and silently fails for everyone after —
 * worse than not offering it. Set NEXT_PUBLIC_ENABLE_EMAIL_SIGNIN=true once
 * Resend (or any SMTP) is wired up in Supabase.
 */
const EMAIL_SIGNIN_ENABLED = process.env.NEXT_PUBLIC_ENABLE_EMAIL_SIGNIN === "true";

/** Google, and optionally email, wherever we ask someone to identify themselves. */
export function SignInPanel({ next = "/", compact = false }: { next?: string; compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const configured = isSupabaseConfigured();

  function guard() {
    if (configured) return true;
    toast.error("Add your Supabase keys to .env.local to enable sign-in.");
    return false;
  }

  if (sent && EMAIL_SIGNIN_ENABLED) {
    return (
      <div className="surface-sunken rounded-xl border border-line p-5 text-center">
        <p className="text-3xl" aria-hidden>📬</p>
        <p className="mt-2 font-display font-extrabold">Check your inbox</p>
        <p className="mt-1 text-sm text-muted">
          We sent a sign-in link to <span className="font-semibold">{email}</span>. It expires in an
          hour. Look in spam if it has not arrived in a minute.
        </p>
        <Button variant="ghost" size="sm" className="mt-3" onClick={() => setSent(false)}>
          Use a different address
        </Button>
      </div>
    );
  }

  return (
    <div className={compact ? "" : "surface-raised rounded-xl border border-line p-5"}>
      <Button
        variant="outline"
        size="lg"
        className="w-full"
        disabled={busy}
        onClick={async () => {
          if (!guard()) return;
          try {
            await signInWithGoogle(next);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Could not start sign-in");
          }
        }}
      >
        <GoogleMark /> Continue with Google
      </Button>

      {EMAIL_SIGNIN_ENABLED && (
        <>
          <div className="my-4 flex items-center gap-3 text-xs font-semibold text-muted">
            <span className="h-px flex-1 bg-[var(--line)]" />
            or
            <span className="h-px flex-1 bg-[var(--line)]" />
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!guard()) return;
              setBusy(true);
              try {
                await signInWithEmail(email, next);
                setSent(true);
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Could not send the link");
              } finally {
                setBusy(false);
              }
            }}
          >
            <Label htmlFor="signin-email">Email</Label>
            <Input
              id="signin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              autoComplete="email"
            />
            <Button type="submit" size="lg" className="mt-3 w-full" disabled={busy || !email.trim()}>
              <Mail /> {busy ? "Sending…" : "Email me a link"}
            </Button>
            <p className="mt-2 text-center text-xs text-muted">
              No password. We mail you a link that signs you in.
            </p>
          </form>
        </>
      )}

      {!EMAIL_SIGNIN_ENABLED && (
        <p className="mt-3 text-center text-xs text-muted">
          We only ask for your name and photo. No posts, no contacts, nothing else.
        </p>
      )}

    </div>
  );
}
