import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-saffron text-white shadow-[0_6px_0_-1px_color-mix(in_oklab,var(--color-saffron)_60%,black)] hover:brightness-105 active:shadow-[0_2px_0_-1px_color-mix(in_oklab,var(--color-saffron)_60%,black)] active:translate-y-[3px]",
        ink: "bg-ink text-paper hover:opacity-90 dark:bg-white dark:text-ink",
        outline: "border-2 border-line-strong surface-raised hover:border-saffron hover:text-saffron",
        ghost: "hover:surface-sunken",
        chip: "border border-line surface-raised hover:border-saffron",
      },
      size: {
        sm: "h-8 px-3 text-xs [&_svg]:size-3.5",
        md: "h-10 px-4 [&_svg]:size-4",
        lg: "h-12 px-6 text-base [&_svg]:size-5",
        icon: "size-10 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
