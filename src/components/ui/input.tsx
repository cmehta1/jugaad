import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "surface-raised h-12 w-full rounded-xl border-2 border-line px-4 text-base outline-none transition-colors placeholder:text-muted focus:border-saffron",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "surface-raised w-full resize-y rounded-xl border-2 border-line p-4 text-base leading-relaxed outline-none transition-colors placeholder:text-muted focus:border-saffron",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("mb-2 block text-sm font-bold tracking-wide uppercase text-muted", className)}
      {...props}
    />
  );
}
