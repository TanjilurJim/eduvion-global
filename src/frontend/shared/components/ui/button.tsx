import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/frontend/shared/lib/utils";

// Adapted from shadcn/ui's New York Button. Keep the existing animation selectors.
const buttonVariants = cva("", {
  variants: {
    variant: {
      default: "cta",
      wave: "cta waveBtn",
      secondary: "more",
      unstyled: "",
    },
  },
  defaultVariants: { variant: "default" },
});

function Button({
  className,
  variant = "default",
  asChild = false,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant }), className) || undefined}
      {...props}
    />
  );
}

export { Button, buttonVariants };
