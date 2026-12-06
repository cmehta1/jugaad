"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ensureSession, isSupabaseConfigured, supabaseBrowser } from "@/lib/supabase/client";

export type VoteKind = "upvote" | "tried";

type Ctx = {
  ready: boolean;
  has: (jugaadId: string, kind: VoteKind) => boolean;
  toggle: (jugaadId: string, kind: VoteKind) => Promise<number>;
};

const VotesContext = createContext<Ctx | null>(null);

const key = (id: string, kind: VoteKind) => `${id}:${kind}`;

/** Loads the visitor's votes once, then keeps them in memory for the session. */
export function VotesProvider({ children }: { children: React.ReactNode }) {
  const [mine, setMine] = useState<Set<string>>(new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isSupabaseConfigured()) {
        setReady(true);
        return;
      }
      try {
        await ensureSession();
        const { data } = await supabaseBrowser().from("votes").select("jugaad_id, kind");
        if (cancelled) return;
        setMine(new Set((data ?? []).map((v) => key(v.jugaad_id as string, v.kind as VoteKind))));
      } catch {
        // Voting stays disabled; browsing is unaffected.
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const has = useCallback((id: string, kind: VoteKind) => mine.has(key(id, kind)), [mine]);

  /** Returns +1 or -1 so the caller can nudge its own counter. */
  const toggle = useCallback(
    async (id: string, kind: VoteKind) => {
      if (!isSupabaseConfigured()) {
        toast.error("Voting needs Supabase. Add your keys to .env.local.");
        return 0;
      }

      const supabase = supabaseBrowser();
      const k = key(id, kind);
      const active = mine.has(k);

      setMine((prev) => {
        const next = new Set(prev);
        active ? next.delete(k) : next.add(k);
        return next;
      });

      try {
        const session = await ensureSession();
        if (!session) throw new Error("no session");

        // upsert, not insert: (jugaad_id, user_id, kind) is the primary key, so
        // a second insert of the same vote raises 23505 and the visitor is told
        // their vote failed when it is actually already saved.
        const { error } = active
          ? await supabase.from("votes").delete().match({ jugaad_id: id, kind, user_id: session.user.id })
          : await supabase
              .from("votes")
              .upsert(
                { jugaad_id: id, kind, user_id: session.user.id },
                { onConflict: "jugaad_id,user_id,kind", ignoreDuplicates: true }
              );
        if (error) throw error;
        return active ? -1 : 1;
      } catch {
        setMine((prev) => {
          const next = new Set(prev);
          active ? next.add(k) : next.delete(k);
          return next;
        });
        toast.error("Vote didn't save. Check your connection and try again.");
        return 0;
      }
    },
    [mine]
  );

  const value = useMemo(() => ({ ready, has, toggle }), [ready, has, toggle]);
  return <VotesContext.Provider value={value}>{children}</VotesContext.Provider>;
}

export function useVotes() {
  const ctx = useContext(VotesContext);
  if (!ctx) throw new Error("useVotes must be used inside VotesProvider");
  return ctx;
}
