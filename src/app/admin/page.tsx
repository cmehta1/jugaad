import Image from "next/image";
import { categoryOf } from "@/lib/categories";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Jugaad } from "@/lib/types";
import { timeAgo } from "@/lib/utils";
import { currentAdmin, isModerator, listAdmins, moderate } from "./actions";
import { AdminList, PasscodeForm } from "./moderation-console";

export const dynamic = "force-dynamic";
export const metadata = { title: "Moderation", robots: { index: false } };

export default async function AdminPage() {
  if (!(await isModerator())) {
    return (
      <div className="px-4 py-20">
        <PasscodeForm />
      </div>
    );
  }

  const { data } = await supabaseAdmin()
    .from("jugaads")
    .select("*")
    .in("status", ["pending", "rejected"])
    .order("created_at", { ascending: false })
    .limit(100);

  const queue = (data ?? []) as Jugaad[];
  const [admins, me] = await Promise.all([listAdmins(), currentAdmin()]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl">Review queue</h1>
      <p className="mt-1 text-muted">
        {queue.length === 0 ? "Nothing waiting. Queue is clear." : `${queue.length} submissions to review.`}
      </p>

      <ul className="mt-8 space-y-4">
        {queue.map((jugaad) => {
          const category = categoryOf(jugaad.category);
          return (
            <li key={jugaad.id} className="surface-raised overflow-hidden rounded-card border border-line">
              <div className="flex gap-4 p-4">
                <div
                  className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl text-3xl"
                  style={{ background: `linear-gradient(135deg, ${category.from}, ${category.to})` }}
                >
                  {jugaad.image_url ? (
                    <Image src={jugaad.image_url} alt="" fill sizes="96px" className="object-cover" />
                  ) : (
                    <span aria-hidden>{category.emoji}</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="surface-sunken rounded px-2 py-0.5 text-[11px] font-bold uppercase">
                      {jugaad.status}
                    </span>
                    <span className="text-xs text-muted">
                      {category.label} · {jugaad.submitter_name} · {timeAgo(jugaad.created_at)}
                    </span>
                  </div>
                  <h2 className="mt-1 text-lg leading-snug">{jugaad.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{jugaad.description}</p>
                  {jugaad.suggested_category && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-dashed border-saffron px-2 py-1 text-xs font-bold text-saffron">
                      Proposed category: “{jugaad.suggested_category}”
                    </p>
                  )}

                  {jugaad.problem_tags.length > 0 && (
                    <p className="mt-2 text-xs text-muted">{jugaad.problem_tags.map((t) => `#${t}`).join("  ")}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-2 border-t border-line p-3">
                <form action={moderate}>
                  <input type="hidden" name="id" value={jugaad.id} />
                  <input type="hidden" name="status" value="approved" />
                  <button className="h-9 rounded-full bg-tota px-4 text-sm font-bold text-white">
                    Approve
                  </button>
                </form>
                <form action={moderate}>
                  <input type="hidden" name="id" value={jugaad.id} />
                  <input type="hidden" name="status" value="rejected" />
                  <button className="h-9 rounded-full border-2 border-line-strong px-4 text-sm font-bold hover:border-rani hover:text-rani">
                    Reject
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
      <AdminList admins={admins} me={me} />
    </div>
  );
}
