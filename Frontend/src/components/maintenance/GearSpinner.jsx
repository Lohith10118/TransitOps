import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Truck, Cog } from "lucide-react";

export function GearSpinner({ spinning = true, size = "md" }) {
  const gearRef = useRef(null);

  useEffect(() => {
    if (!spinning) return;
    const tween = gsap.to(gearRef.current, {
      rotate: 360,
      duration: 1.4,
      repeat: -1,
      ease: "linear",
      transformOrigin: "50% 50%",
    });
    return () => tween.kill();
  }, [spinning]);

  const dims = size === "sm" ? "h-8 w-8" : "h-12 w-12";
  const gearDims = size === "sm" ? "h-4 w-4" : "h-6 w-6";

  return (
    <div className="relative inline-flex items-center justify-center">
      <div className={`flex ${dims} items-center justify-center rounded-full bg-surface-raised text-text-muted`}>
        <Truck className={size === "sm" ? "h-4 w-4" : "h-6 w-6"} />
      </div>
      <div ref={gearRef} className="absolute -bottom-1 -right-1 rounded-full bg-danger-dim p-0.5 text-danger">
        <Cog className={gearDims} />
      </div>
    </div>
  );
}
