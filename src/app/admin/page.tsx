import Image from "next/image";
import { categoryOf } from "@/lib/categories";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Jugaad } from "@/lib/types";
import { timeAgo } from "@/lib/utils";
import { currentAdmin, isModerator, listAdmins, moderate, removeJugaad } from "./actions";
import { AdminList, DeleteButton, PasscodeForm } from "./moderation-console";

export const dynamic = "force-dynamic";
export const metadata = { title: "Moderation", robots: { index: false } };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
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

  // The queue only holds pending and rejected rows, so approved jugaads are
  // otherwise unreachable here — and those are the ones that need taking down.
  const term = (q ?? "").trim();
  const { data: found } = term
    ? await supabaseAdmin()
        .from("jugaads")
        .select("*")
        .eq("status", "approved")
        .ilike("title", `%${term}%`)
        .order("created_at", { ascending: false })
        .limit(20)
    : { data: null };
  const results = (found ?? []) as Jugaad[];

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

                  {/* Approving is a judgement about the mechanism and the
                      limit, so a moderator has to see them here rather than
                      open the row in another tab. */}
                  {jugaad.kaise?.length > 0 && (
                    <dl className="mt-3 flex flex-col gap-2 border-l-2 border-line pl-3 text-sm">
                      {jugaad.kahan && <Field label="Where">{jugaad.kahan}</Field>}
                      {jugaad.saman?.length > 0 && (
                        <Field label="Needs">{jugaad.saman.join(" · ")}</Field>
                      )}
                      <Field label="Steps">
                        <ol className="list-decimal pl-4">
                          {jugaad.kaise.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      </Field>
                      {jugaad.kyun && <Field label="Why">{jugaad.kyun}</Field>}
                      {jugaad.kab_nahi && <Field label="Fails when">{jugaad.kab_nahi}</Field>}
                      {jugaad.saavdhani && (
                        <Field label="⚠ Warning">
                          <span className="font-semibold text-mirchi">{jugaad.saavdhani}</span>
                        </Field>
                      )}
                    </dl>
                  )}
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

              {/* Actions follow the row's current state. Offering "Reject" on an
                  already-rejected jugaad was a no-op button that looked like a
                  working control. */}
              <div className="flex flex-wrap gap-2 border-t border-line p-3">
                <form action={moderate}>
                  <input type="hidden" name="id" value={jugaad.id} />
                  <input type="hidden" name="status" value="approved" />
                  <button className="h-9 rounded-full bg-tota px-4 text-sm font-bold text-white">
                    {jugaad.status === "rejected" ? "Approve after all" : "Approve"}
                  </button>
                </form>

                {jugaad.status === "pending" && (
                  <form action={moderate}>
                    <input type="hidden" name="id" value={jugaad.id} />
                    <input type="hidden" name="status" value="rejected" />
                    <button className="h-9 rounded-full border-2 border-line-strong px-4 text-sm font-bold hover:border-rani hover:text-rani">
                      Reject
                    </button>
                  </form>
                )}

                <form action={removeJugaad} className="ml-auto">
                  <input type="hidden" name="id" value={jugaad.id} />
                  <DeleteButton title={jugaad.title} />
                </form>
              </div>
            </li>
          );
        })}
      </ul>
      <section className="surface-raised mt-14 rounded-card border border-line p-6">
        <h2 className="text-xl">Find a live jugaad</h2>
        <p className="mt-1 text-sm text-muted">
          Search anything already approved — to take it down, or to put it back in the queue.
        </p>

        <form className="mt-4 flex flex-wrap gap-2">
          <input
            name="q"
            defaultValue={term}
            placeholder="Search by title…"
            className="min-w-0 flex-1 rounded-full border border-line surface-sunken px-4 py-2 text-sm outline-none focus:border-saffron"
          />
          <button className="h-10 rounded-full bg-ink px-5 text-sm font-bold text-paper dark:bg-white dark:text-ink">
            Search
          </button>
        </form>

        {term && (
          <ul className="mt-5 divide-y divide-[var(--line)]">
            {results.length === 0 && (
              <li className="py-3 text-sm text-muted">Nothing approved matches “{term}”.</li>
            )}
            {results.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{j.title}</span>
                <span className="text-xs text-muted">{j.submitter_name}</span>
                <form action={moderate}>
                  <input type="hidden" name="id" value={j.id} />
                  <input type="hidden" name="status" value="pending" />
                  <button className="h-8 rounded-full border border-line px-3 text-xs font-bold hover:border-saffron">
                    Unpublish
                  </button>
                </form>
                <form action={removeJugaad}>
                  <input type="hidden" name="id" value={j.id} />
                  <DeleteButton title={j.title} />
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <AdminList admins={admins} me={me} />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-wide text-muted uppercase">{label}</dt>
      <dd className="leading-relaxed text-muted">{children}</dd>
    </div>
  );
}
