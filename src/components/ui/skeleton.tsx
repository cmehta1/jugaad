import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("surface-sunken animate-pulse rounded-xl", className)} />;
}
