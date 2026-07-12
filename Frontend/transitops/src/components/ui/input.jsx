import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef(({ className, type = "text", ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 py-2 text-sm text-text placeholder:text-text-muted",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:border-teal transition-colors",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";
