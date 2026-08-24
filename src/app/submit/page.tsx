import { Suspense } from "react";
import type { Metadata } from "next";
import { SubmitForm } from "@/components/submit-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Add a jugaad",
  description: "Share the fix you improvised. Photo, one line, done.",
};

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <header className="mb-9 text-center">
        <p className="font-deva text-sm font-bold tracking-widest text-saffron uppercase">
          अपना जुगाड़ जोड़ें
        </p>
        <h1 className="mt-2 text-4xl text-balance sm:text-5xl">Add your jugaad</h1>
        <p className="mx-auto mt-3 max-w-sm text-muted">
          One photo or clip, one line, and how you actually do it. That is the whole form.
        </p>
      </header>

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <SubmitForm />
      </Suspense>
    </div>
  );
}
