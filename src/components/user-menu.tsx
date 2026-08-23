"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ScrollText, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured, signOut, supabaseBrowser } from "@/lib/supabase/client";
import { SignInPanel } from "@/components/sign-in-panel";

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

type MenuUser = { name: string; avatar: string | null; email: string | null };

export function UserMenu() {
  const [user, setUser] = useState<MenuUser | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setReady(true);
      return;
    }
    const supabase = supabaseBrowser();

    // Anonymous visitors are signed in too, but they are not *identified* —
    // the menu should still offer them Google.
    const read = (u: { is_anonymous?: boolean; user_metadata?: Record<string, unknown>; email?: string } | null) => {
      if (!u || u.is_anonymous) return null;
      const meta = u.user_metadata ?? {};
      return {
        name: (meta.full_name as string) || (meta.name as string) || u.email?.split("@")[0] || "Jugaadu",
        avatar: (meta.avatar_url as string) || (meta.picture as string) || null,
        email: u.email ?? null,
      };
    };

    supabase.auth.getUser().then(({ data }) => {
      setUser(read(data.user));
      setReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(read(session?.user ?? null));
      setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Click-outside and Escape both close the menu.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!ready) return <div className="size-10" aria-hidden />;

  if (!user) {
    return (
      <div ref={boxRef} className="relative">
        <Button variant="outline" size="sm" className="h-10" onClick={() => setOpen((o) => !o)}>
          <GoogleMark />
          <span className="hidden sm:inline">Sign in</span>
        </Button>
        {open && (
          <div className="surface-raised absolute right-0 z-50 mt-2 w-72 rounded-xl border border-line p-4 shadow-xl">
            <SignInPanel next={typeof window === "undefined" ? "/" : window.location.pathname} compact />
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Your account"
        className="grid size-10 place-items-center overflow-hidden rounded-full border-2 border-line-strong transition-colors hover:border-saffron"
      >
        {user.avatar ? (
          // Google's CDN is outside next/image's allowlist, and this is a 40px
          // avatar — a plain img is the right amount of machinery.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatar} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <UserRound className="size-4" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="surface-raised absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-line shadow-xl"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="truncate font-display font-extrabold">{user.name}</p>
            {user.email && <p className="truncate text-xs text-muted">{user.email}</p>}
          </div>
          <Link
            href="/me"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-3 text-sm font-semibold hover:surface-sunken"
          >
            <ScrollText className="size-4" /> My jugaads
          </Link>
          <button
            role="menuitem"
            onClick={async () => {
              setOpen(false);
              await signOut();
              toast.success("Signed out");
              router.refresh();
            }}
            className="flex w-full items-center gap-2 px-4 py-3 text-sm font-semibold hover:surface-sunken"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
