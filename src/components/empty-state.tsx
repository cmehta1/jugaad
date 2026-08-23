import Link from "next/link";
import { Button } from "@/components/ui/button";

export function EmptyState({ query }: { query?: string }) {
  return (
    <div className="surface-raised mx-auto max-w-md rounded-card border-2 border-dashed border-line-strong p-10 text-center">
      <div className="text-5xl" aria-hidden>
        🧰
      </div>
      <h3 className="mt-4 text-xl">
        {query ? `No jugaad for "${query}" yet` : "Nothing here yet"}
      </h3>
      <p className="mt-2 text-sm text-muted">
        {query
          ? "Looks like you found a gap. If you have solved this at home, you are the first."
          : "Clear the filters, or add the first jugaad in this category."}
      </p>
      <Link href={query ? `/submit?title=${encodeURIComponent(query)}` : "/submit"}>
        <Button className="mt-5">Add this jugaad</Button>
      </Link>
    </div>
  );
}
