"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Camera, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { CATEGORIES, categoryOf } from "@/lib/categories";
import { compressImage } from "@/lib/compress";
import { ensureSession, isSupabaseConfigured, supabaseBrowser } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/**
 * Three photos. Storage is 1 GB on the free tier, so every extra slot divides
 * how many jugaads fit before it runs out.
 */
const MAX_PHOTOS = 3;
const TITLE_MAX = 90;

/** The line under a field that says what good input looks like. */
function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mt-1.5 text-sm leading-relaxed text-muted">{children}</p>;
}
const DESC_MAX = 1500;

type Step = "details" | "preview" | "done";

export function SubmitForm() {
  const params = useSearchParams();
  const fileInput = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("details");
  const [title, setTitle] = useState(params.get("title") ?? "");
  const [description, setDescription] = useState("");
  const [kahan, setKahan] = useState("");
  const [saman, setSaman] = useState("");
  const [kaise, setKaise] = useState("");
  const [kyun, setKyun] = useState("");
  const [kabNahi, setKabNahi] = useState("");
  const [category, setCategory] = useState<string>("");
  // "Something else" keeps the row on a real category so it still renders,
  // while carrying the submitter's proposed name to the moderation queue.
  const [suggested, setSuggested] = useState("");
  const [proposing, setProposing] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState("");
  const [name, setName] = useState("");
  /** Non-null once we know the visitor signed in with Google or email. */
  const [account, setAccount] = useState<{ name: string; email: string | null } | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    ensureSession().catch(() => {});
  }, []);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviewUrls(urls);
    // Revoking on every change matters here: three photos re-picked a few
    // times leaves a pile of blob URLs pinned in memory otherwise.
    return () => urls.forEach(URL.revokeObjectURL);
  }, [files]);

  /** Textareas collect lists one per line; blank lines are not items. */
  const lines = (s: string) =>
    s.split("\n").map((l) => l.replace(/^[-*\d.)\s]+/, "").trim()).filter(Boolean);

  // Why and where-it-fails are required, not encouraged. A jugaad without a
  // mechanism is a platitude and one without a limit is a trap, and both get
  // rejected in moderation anyway — asking here is cheaper than rejecting.
  const canContinue =
    title.trim().length >= 5 &&
    description.trim().length >= 10 &&
    kahan.trim().length >= 5 &&
    lines(kaise).length >= 1 &&
    kyun.trim().length >= 15 &&
    kabNahi.trim().length >= 15 &&
    (category !== "" || suggested.trim().length >= 2);

  async function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (picked.length === 0) return;

    // Photos only. A clip needs transcoding to play reliably on Android, and
    // a feed of autoplaying video is the fastest way to exhaust a free tier.
    if (picked.some((f) => !f.type.startsWith("image/"))) {
      toast.error("Photos only for now — pick a JPG or PNG.");
      return;
    }

    const room = MAX_PHOTOS - files.length;
    if (room <= 0) {
      toast.error(`Three photos is the limit.`);
      return;
    }
    if (picked.length > room) toast.info(`Added the first ${room}. Three photos is the limit.`);

    setBusy(true);
    try {
      const shrunk = await Promise.all(picked.slice(0, room).map(compressImage));
      setFiles((current) => [...current, ...shrunk]);
    } finally {
      setBusy(false);
    }
  }


  function addTag(raw: string) {
    const tag = raw.trim().toLowerCase().replace(/^#/, "").slice(0, 24);
    if (!tag || tags.includes(tag) || tags.length >= 6) return;
    setTags((t) => [...t, tag]);
    setTagDraft("");
  }

  // A signed-in person already told us their name; asking again is friction,
  // and letting them type a different one makes the byline meaningless.
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    supabaseBrowser()
      .auth.getUser()
      .then(({ data }) => {
        const u = data.user;
        if (!u || u.is_anonymous) return;
        const meta = u.user_metadata ?? {};
        const display =
          (meta.full_name as string) || (meta.name as string) || u.email?.split("@")[0] || "";
        if (!display) return;
        setAccount({ name: display, email: u.email ?? null });
        setName(display);
      })
      .catch(() => {});
  }, []);

  async function submit() {
    if (!isSupabaseConfigured()) {
      toast.error("Add your Supabase keys to .env.local to accept submissions.");
      return;
    }

    setBusy(true);
    try {
      const session = await ensureSession();
      if (!session) throw new Error("Could not start a session");
      const supabase = supabaseBrowser();
      const userId = session.user.id;

      let image_url: string | null = null;

      // Sequential rather than parallel: three uploads at once on Indian
      // mobile data is where they start timing out, and a partial failure
      // here would leave orphaned objects in the bucket.
      const uploaded: string[] = [];
      for (const f of files) {
        const ext = f.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("jugaad-media")
          .upload(path, f, { cacheControl: "31536000", contentType: f.type });
        if (uploadError) throw uploadError;
        uploaded.push(supabase.storage.from("jugaad-media").getPublicUrl(path).data.publicUrl);
      }

      // image_url stays the first photo: cards, the OG image and every row
      // predating the gallery all read that column.
      image_url = uploaded[0] ?? null;

      const submitterName = name.trim() || "Anonymous Jugaadu";

      const { error } = await supabase.from("jugaads").insert({
        title: title.trim(),
        description: description.trim(),
        kahan: kahan.trim() || null,
        saman: lines(saman),
        kaise: lines(kaise),
        kyun: kyun.trim() || null,
        kab_nahi: kabNahi.trim() || null,
        category: category || "rozmarra",
        suggested_category: suggested.trim() || null,
        problem_tags: tags,
        image_url,
        image_urls: uploaded,
        user_id: userId,
        submitter_name: submitterName,
        status: "pending",
      });
      if (error) throw error;

      // Only a name the visitor typed themselves should overwrite the profile;
      // an account name is already there and rewriting it is a no-op at best.
      if (!account && name.trim()) {
        await supabase.from("profiles").update({ display_name: submitterName }).eq("id", userId);
      }

      setStep("done");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      toast.error(`Could not submit: ${message}`);
    } finally {
      setBusy(false);
    }
  }

  if (step === "done") {
    return (
      <div className="surface-raised mx-auto max-w-md rounded-card border-2 border-line-strong p-10 text-center">
        <div className="text-6xl" aria-hidden>
          🎉
        </div>
        <h2 className="mt-4 text-2xl">Bhej diya!</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Your jugaad is in the review queue. Once it is approved it goes live on the feed and the
          upvotes start counting towards your level.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Link href="/">
            <Button className="w-full">Back to the feed</Button>
          </Link>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              setStep("details");
              setTitle("");
              setDescription("");
              setCategory("");
              setTags([]);
              setFiles([]);
            }}
          >
            Add another one
          </Button>
        </div>
      </div>
    );
  }

  if (step === "preview") {
    const cat = categoryOf(category);
    return (
      <div className="mx-auto max-w-md">
        <button
          type="button"
          onClick={() => setStep("details")}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-muted hover:text-saffron"
        >
          <ArrowLeft className="size-4" /> Keep editing
        </button>

        <p className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">
          This is how it will look
        </p>

        <article className="surface-raised relative overflow-hidden rounded-card border border-line">
          <span aria-hidden className="tape absolute -top-2 left-6 z-10 h-6 w-16 -rotate-6 rounded-[2px]" />
          <div
            className="relative grid aspect-[4/3] place-items-center overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${cat.from}, ${cat.to})` }}
          >
            {previewUrls[0] ? (
              // Local blob preview — plain img on purpose, next/image cannot optimise it.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrls[0]} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="text-6xl drop-shadow" aria-hidden>
                {cat.emoji}
              </span>
            )}
            <span className="surface-raised absolute bottom-3 left-3 rounded-full px-2.5 py-1 text-xs font-bold">
              {cat.emoji} {cat.label}
            </span>
          </div>

          <div className="p-4">
            <h3 className="text-lg leading-snug">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <span key={t} className="surface-sunken rounded-md px-2 py-0.5 text-[11px] font-semibold text-muted">
                  #{t}
                </span>
              ))}
            </div>
          </div>
          <div className="border-t border-line px-4 py-2.5 text-xs text-muted">
            by <span className="font-semibold">{name.trim() || "Anonymous Jugaadu"}</span> · abhi abhi
          </div>
        </article>

        <Button size="lg" className="mt-6 w-full" disabled={busy} onClick={submit}>
          {busy ? <Loader2 className="animate-spin" /> : null}
          {busy ? "Sending…" : "Submit jugaad"}
        </Button>
        <p className="mt-3 text-center text-xs text-muted">
          Goes to a reviewer first. Usually live within a day.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      {/* Media */}
      <div>
        <Label htmlFor="media">Photos</Label>
        <input
          ref={fileInput}
          id="media"
          type="file"
          accept="image/*"
          // No `capture` attribute on purpose. Setting it forces the camera
          // straight open on a phone and removes the gallery option entirely —
          // but most jugaads are photographed before the person sits down to
          // write one up. Without it the phone offers camera *and* gallery.
          multiple
          onChange={pickFile}
          className="sr-only"
        />
        {previewUrls.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {previewUrls.map((url, i) => (
              <div
                key={url}
                className="surface-sunken relative size-24 overflow-hidden rounded-xl border border-line"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  aria-label={`Remove ${`photo ${i + 1}`}`}
                  onClick={() => setFiles((c) => c.filter((_, n) => n !== i))}
                  className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-ink/75 text-white hover:bg-rani"
                >
                  <X className="size-3.5" />
                </button>
                {i === 0 && (
                  <span className="absolute bottom-1 left-1 rounded bg-ink/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    Cover
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {files.length < MAX_PHOTOS && (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className={cn(
              "surface-sunken relative grid w-full place-items-center overflow-hidden rounded-xl border-2 border-dashed border-line-strong transition hover:border-saffron",
              files.length > 0 ? "h-20" : "h-44"
            )}
          >
            <span className="flex flex-col items-center gap-2 text-muted">
              {busy ? <Loader2 className="size-6 animate-spin" /> : <Camera className="size-6" />}
              <span className="text-sm font-semibold">
                {files.length > 0
                  ? `Add another photo (${files.length}/${MAX_PHOTOS})`
                  : "Tap to add photos"}
              </span>
              {files.length === 0 && (
                <>
                  <span className="text-xs">Optional — we draw a card for you if you skip it</span>
                  <span className="text-xs opacity-80">Up to {MAX_PHOTOS} photos</span>
                </>
              )}
            </span>
          </button>
        )}
      </div>

      {/* Title */}
      <div>
        <Label htmlFor="title">The jugaad, in one line</Label>
        <Input
          id="title"
          value={title}
          maxLength={TITLE_MAX}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Table fan + gili chaddar = poor man's AC"
        />
        <p className="mt-1 text-right text-xs text-muted">
          {title.length}/{TITLE_MAX}
        </p>
      </div>

      {/* The one-line summary that goes on the card. */}
      <div>
        <Label htmlFor="description">In one line, what is the jugaad?</Label>
        <Textarea
          id="description"
          rows={2}
          maxLength={DESC_MAX}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Matke ko geele kapde se ghero — bina bijli ke paani thanda rehta hai."
        />
        <Hint>This is what people see on the card. The details go below.</Hint>
      </div>

      <div>
        <Label htmlFor="kahan">Where does it help?</Label>
        <Textarea
          id="kahan"
          rows={2}
          maxLength={400}
          value={kahan}
          onChange={(e) => setKahan(e.target.value)}
          placeholder="Sookhi garmi mein, jahan fridge nahi hai ya bijli jaati rehti hai."
        />
        <Hint>When and where this applies, so a reader knows if it is for them.</Hint>
      </div>

      <div>
        <Label htmlFor="saman">What do you need?</Label>
        <Textarea
          id="saman"
          rows={3}
          maxLength={600}
          value={saman}
          onChange={(e) => setSaman(e.target.value)}
          placeholder={"Matka\nDo sooti kapde\nPaani"}
        />
        <Hint>One thing per line. Leave it blank if nothing is needed.</Hint>
      </div>

      <div>
        <Label htmlFor="kaise">How do you do it?</Label>
        <Textarea
          id="kaise"
          rows={5}
          maxLength={DESC_MAX}
          value={kaise}
          onChange={(e) => setKaise(e.target.value)}
          placeholder={"Kapda bhigo ke nichod lo.\nMatke ke chaaron taraf lapet do.\nChhaanv mein, hawa wali jagah rakho."}
        />
        <Hint>One step per line, in order.</Hint>
      </div>

      <div>
        <Label htmlFor="kyun">Why does it work?</Label>
        <Textarea
          id="kyun"
          rows={3}
          maxLength={DESC_MAX}
          value={kyun}
          onChange={(e) => setKyun(e.target.value)}
          placeholder="Geele kapde se paani bhaap banta hai, aur bhaap bante waqt woh garmi paani se hi leta hai."
        />
        <Hint>
          The actual reason — evaporation, a loose contact, surface tension. “It just works” is
          not a reason, and a reader who knows why can adapt it when their situation differs.
        </Hint>
      </div>

      <div>
        <Label htmlFor="kabNahi">When will it not work?</Label>
        <Textarea
          id="kabNahi"
          rows={3}
          maxLength={DESC_MAX}
          value={kabNahi}
          onChange={(e) => setKabNahi(e.target.value)}
          placeholder="Umas wale shehron mein bhaap banti hi nahi, isliye matka thanda nahi karta."
        />
        <Hint>
          The limit, the failure, or the risk. Every jugaad has one, and this is the part that
          saves somebody a wasted afternoon — or worse.
        </Hint>
      </div>

      {/* Category */}
      <div>
        <Label>Category</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold transition",
                category === c.id
                  ? "border-ink bg-ink text-paper dark:border-white dark:bg-white dark:text-ink"
                  : "border-line surface-raised hover:border-saffron"
              )}
            >
              <span aria-hidden>{c.emoji}</span> {c.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setProposing((p) => !p);
              setCategory("");
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-dashed px-3.5 py-2 text-sm font-bold transition",
              proposing
                ? "border-saffron text-saffron"
                : "border-line-strong surface-raised hover:border-saffron"
            )}
          >
            <span aria-hidden>➕</span> Something else
          </button>
        </div>

        {proposing && (
          <div className="mt-3 rounded-xl border border-dashed border-line-strong surface-sunken p-3">
            <Label htmlFor="suggested">What would you call it?</Label>
            <Input
              id="suggested"
              value={suggested}
              maxLength={30}
              onChange={(e) => setSuggested(e.target.value)}
              placeholder="Shaadi, Kheti, Padhai…"
            />
            <p className="mt-2 text-xs text-muted">
              We will file it under Rozmarra for now. If enough people ask for the same one, it
              becomes a real category.
            </p>
          </div>
        )}
      </div>

      {/* Tags */}
      <div>
        <Label htmlFor="tags">Which problem does it solve?</Label>
        <div className="flex gap-2">
          <Input
            id="tags"
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                addTag(tagDraft);
              }
            }}
            placeholder="garmi, power cut, no ac"
          />
          <Button type="button" variant="outline" size="icon" className="size-12 shrink-0" onClick={() => addTag(tagDraft)} aria-label="Add tag">
            <Plus />
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTags((prev) => prev.filter((x) => x !== t))}
                className="surface-sunken inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold hover:text-rani"
              >
                #{t} <X className="size-3" />
              </button>
            ))}
          </div>
        )}
        <p className="mt-1.5 text-xs text-muted">Up to 6. These are what people search for.</p>
      </div>

      {/* Name — asked for only when we do not already know it. */}
      {account ? (
        <div className="surface-sunken flex flex-wrap items-center gap-2 rounded-xl border border-line p-3 text-sm">
          <span className="text-muted">Posting as</span>
          <span className="font-display font-extrabold">{account.name}</span>
          {account.email && <span className="text-xs text-muted">({account.email})</span>}
          <Link href="/me" className="ml-auto text-xs font-semibold text-saffron hover:underline">
            My jugaads
          </Link>
        </div>
      ) : (
        <div>
          <Label htmlFor="name">Your name on the card</Label>
          <Input
            id="name"
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder="Anonymous Jugaadu"
          />
          <p className="mt-2 text-xs text-muted">
            Posting anonymously. Leave it blank and the card says “Anonymous Jugaadu”.{" "}
            <span className="font-semibold">Sign in</span> instead and your jugaads follow you to
            any device.
          </p>
        </div>
      )}

      <Button size="lg" className="w-full" disabled={!canContinue || busy} onClick={() => setStep("preview")}>
        Preview card
      </Button>
      {!canContinue && (
        <p className="text-center text-xs text-muted">
          Add a title, the one-line summary, where it helps, the steps, why it works, when it
          does not, and a category to continue.
        </p>
      )}
    </div>
  );
}
