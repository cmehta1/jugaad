import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-6xl" aria-hidden>
        🔩
      </p>
      <h1 className="mt-5 text-3xl">This one came loose</h1>
      <p className="mt-2 text-muted">
        The page you asked for is not here. It may have been removed during moderation.
      </p>
      <Link href="/">
        <Button className="mt-6">Back to the feed</Button>
      </Link>
    </div>
  );
}
