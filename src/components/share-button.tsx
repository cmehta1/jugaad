"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { cn, SITE_URL } from "@/lib/utils";

const wa = (t: string) => `https://wa.me/?text=${encodeURIComponent(t)}`;
const x = (t: string, u: string) =>
  `https://twitter.com/intent/tweet?text=${encodeURIComponent(t)}&url=${encodeURIComponent(u)}`;

export function ShareButton({
  id,
  title,
  compact = false,
}: {
  id: string;
  title: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = `${SITE_URL}/j/${id}`;
  const line = `${title} — ek dum solid jugaad 🔧`;

  async function onShare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: line, url });
        return;
      } catch {
        // User dismissed the sheet; fall through to the menu.
      }
    }
    setOpen((v) => !v);
  }

  async function copy(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Link copied");
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onShare}
        aria-label="Share this jugaad"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-line surface-raised font-bold transition-colors hover:border-rani hover:text-rani",
          compact ? "size-8 justify-center" : "h-9 px-3.5 text-sm"
        )}
      >
        <Share2 className="size-4" />
        {!compact && "Share"}
      </button>

      {open && (
        <div
          className="surface-raised absolute right-0 bottom-full z-30 mb-2 w-44 overflow-hidden rounded-xl border border-line-strong shadow-xl"
          onMouseLeave={() => setOpen(false)}
        >
          <a
            href={wa(`${line}\n${url}`)}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold hover:surface-sunken"
          >
            <span aria-hidden>🟢</span> WhatsApp
          </a>
          <a
            href={x(line, url)}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold hover:surface-sunken"
          >
            <span aria-hidden>𝕏</span> Post on X
          </a>
          <button
            type="button"
            onClick={copy}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-semibold hover:surface-sunken"
          >
            {copied ? <Check className="size-4 text-tota" /> : <Link2 className="size-4" />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      )}
    </div>
  );
}
