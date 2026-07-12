import { forwardRef, useEffect, useState } from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

export const Progress = forwardRef(({ className, value = 0, color = "var(--color-teal)", delay = 0, ...props }, ref) => {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return (
    <ProgressPrimitive.Root
      ref={ref}
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-surface-raised", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full transition-transform duration-1000 ease-out"
        style={{ width: `${animated}%`, background: color, transition: "width 1000ms cubic-bezier(0.16, 1, 0.3, 1)" }}
      />
    </ProgressPrimitive.Root>
  );
});
Progress.displayName = "Progress";
