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

const MAX_VIDEO_BYTES = 8 * 1024 * 1024;
const TITLE_MAX = 90;
const DESC_MAX = 1500;

type Step = "details" | "preview" | "done";

export function SubmitForm() {
  const params = useSearchParams();
  const fileInput = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("details");
  const [title, setTitle] = useState(params.get("title") ?? "");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState("");
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    ensureSession().catch(() => {});
  }, []);

  useEffect(() => {
    if (!file) return setPreviewUrl(null);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const isVideo = file?.type.startsWith("video/") ?? false;
  const canContinue =
    title.trim().length >= 5 && description.trim().length >= 10 && category !== "";

  async function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    if (!picked) return;

    if (picked.type.startsWith("video/") && picked.size > MAX_VIDEO_BYTES) {
      toast.error("Video is over 8 MB. Trim it or upload a photo instead.");
      e.target.value = "";
      return;
    }

    setBusy(true);
    try {
      setFile(await compressImage(picked));
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  function addTag(raw: string) {
    const tag = raw.trim().toLowerCase().replace(/^#/, "").slice(0, 24);
    if (!tag || tags.includes(tag) || tags.length >= 6) return;
    setTags((t) => [...t, tag]);
    setTagDraft("");
  }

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
      let video_url: string | null = null;

      if (file) {
        const ext = file.name.split(".").pop()?.toLowerCase() || (isVideo ? "mp4" : "jpg");
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("jugaad-media")
          .upload(path, file, { cacheControl: "31536000", contentType: file.type });
        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from("jugaad-media").getPublicUrl(path);
        isVideo ? (video_url = data.publicUrl) : (image_url = data.publicUrl);
      }

      const submitterName = name.trim() || "Anonymous Jugaadu";

      const { error } = await supabase.from("jugaads").insert({
        title: title.trim(),
        description: description.trim(),
        category,
        problem_tags: tags,
        image_url,
        video_url,
        user_id: userId,
        submitter_name: submitterName,
        status: "pending",
      });
      if (error) throw error;

      if (name.trim()) {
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
              setFile(null);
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
            {previewUrl ? (
              isVideo ? (
                <video src={previewUrl} className="h-full w-full object-cover" muted loop autoPlay playsInline />
              ) : (
                // Local blob preview — plain img on purpose, next/image cannot optimise it.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt="" className="h-full w-full object-cover" />
              )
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
        <Label htmlFor="media">Photo or short video</Label>
        <input
          ref={fileInput}
          id="media"
          type="file"
          accept="image/*,video/mp4,video/quicktime,video/webm"
          capture="environment"
          onChange={pickFile}
          className="sr-only"
        />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="surface-sunken relative grid h-44 w-full place-items-center overflow-hidden rounded-xl border-2 border-dashed border-line-strong transition hover:border-saffron"
        >
          {previewUrl ? (
            isVideo ? (
              <video src={previewUrl} className="h-full w-full object-cover" muted loop autoPlay playsInline />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="" className="h-full w-full object-cover" />
            )
          ) : (
            <span className="flex flex-col items-center gap-2 text-muted">
              {busy ? <Loader2 className="size-6 animate-spin" /> : <Camera className="size-6" />}
              <span className="text-sm font-semibold">Tap to add a photo</span>
              <span className="text-xs">Optional — we draw a card for you if you skip it</span>
            </span>
          )}
        </button>
        {file && (
          <button
            type="button"
            onClick={() => setFile(null)}
            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-muted hover:text-rani"
          >
            <X className="size-3.5" /> Remove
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

      {/* Description */}
      <div>
        <Label htmlFor="description">How exactly do you do it?</Label>
        <Textarea
          id="description"
          rows={5}
          maxLength={DESC_MAX}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What you need, the steps, and the one thing people get wrong."
        />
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
        </div>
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

      {/* Name */}
      <div>
        <Label htmlFor="name">Your name on the card</Label>
        <Input
          id="name"
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          placeholder="Anonymous Jugaadu"
        />
      </div>

      <Button size="lg" className="w-full" disabled={!canContinue || busy} onClick={() => setStep("preview")}>
        Preview card
      </Button>
      {!canContinue && (
        <p className="text-center text-xs text-muted">
          Add a title, a description and a category to continue.
        </p>
      )}
    </div>
  );
}
