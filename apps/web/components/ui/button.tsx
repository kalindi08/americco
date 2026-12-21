import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

// Owned shadcn/ui Button variant, with one Radix composition point.
const buttonVariants = cva(
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-button px-6 py-3 font-semibold text-base motion-safe:transition-colors motion-safe:duration-150 active:opacity-90 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-accent",
        outline:
          "border border-primary bg-background text-primary hover:bg-surface",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };
export function Button({
  asChild = false,
  className,
  variant,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      data-slot="button"
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  );
}
