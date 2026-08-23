import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  tint,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tint?: string }) {
  return (
    <span
      style={
        tint
          ? {
              color: tint,
              borderColor: `color-mix(in oklab, ${tint} 45%, transparent)`,
              backgroundColor: `color-mix(in oklab, ${tint} 12%, transparent)`,
            }
          : undefined
      }
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold",
        className
      )}
      {...props}
    />
  );
}
