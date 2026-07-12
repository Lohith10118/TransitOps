import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Card, CardContent } from "@/components/ui/card";
import { useCountUp } from "@/hooks/useCountUp";
import { cn } from "@/lib/utils";

export function KpiCard({ label, value, prefix = "", suffix = "", icon: Icon, accent = "teal", index = 0 }) {
  const ref = useRef(null);
  const animated = useCountUp(value, { delay: index * 0.08 });

  useEffect(() => {
    gsap.fromTo(
      ref.current,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.5, delay: index * 0.08, ease: "power2.out" }
    );
  }, [index]);

  const accentMap = {
    teal: "text-teal",
    amber: "text-amber",
    danger: "text-danger",
    violet: "text-violet",
  };

  return (
    <Card ref={ref} className="opacity-0">
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</p>
          <p className={cn("mt-2 font-mono text-3xl font-semibold", accentMap[accent])}>
            {prefix}
            {animated}
            {suffix}
          </p>
        </div>
        {Icon && (
          <div className={cn("rounded-lg bg-surface-raised p-2.5", accentMap[accent])}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
