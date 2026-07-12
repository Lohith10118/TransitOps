import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border",
  {
    variants: {
      variant: {
        neutral: "bg-surface-raised text-text-muted border-hairline",
        teal: "bg-teal-dim text-teal border-teal/30",
        amber: "bg-amber-dim text-amber border-amber/30",
        danger: "bg-danger-dim text-danger border-danger/30",
        violet: "bg-surface-raised text-violet border-violet/30",
        success: "bg-teal-dim text-teal border-teal/30",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
);

export function Badge({ className, variant, dot = true, children, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
