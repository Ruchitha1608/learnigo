import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-black text-white shadow-xs hover:bg-black/90 rounded-[0.1rem]!",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 rounded-[0.2rem]! focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground rounded-[0.2rem] dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-white text-black shadow-xs hover:bg-white/80 rounded-[0.1rem]!",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50 rounded-[0.3rem]!",
        link: "text-primary underline-offset-4 hover:underline",
        // Chat input variants
        "chat-control": 
          "bg-muted border border-border rounded-2xl hover:bg-muted/80 font-medium text-sm sm:text-base text-foreground tracking-tight",
        "chat-submit": 
          "bg-primary hover:bg-primary/90 rounded-2xl flex items-center justify-center text-primary-foreground",
        // Prompt suggestion variant
        "prompt-action": 
          "bg-secondary hover:bg-secondary/80 rounded-lg flex items-center justify-center text-black p-0",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3 ",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        // Chat input sizes
        "chat-control": "h-10 sm:h-11 px-3 sm:px-4 py-2",
        "chat-control-compact": "h-8 sm:h-9 px-2.5 sm:px-3 py-1.5 gap-1.5",
        "chat-submit": "h-10 sm:h-11 w-10 sm:w-11 p-3",
        // Prompt suggestion size
        "prompt-action": "w-7 h-7",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
