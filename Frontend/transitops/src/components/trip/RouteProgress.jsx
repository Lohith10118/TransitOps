import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Truck, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

// status -> how far along the route the truck sits, and whether it's animating
const STATUS_PROGRESS = {
  Draft: 0,
  Dispatched: 62,
  Completed: 100,
  Cancelled: 30,
};

export function RouteProgress({ source, destination, status, className }) {
  const truckRef = useRef(null);
  const trackRef = useRef(null);
  const pct = STATUS_PROGRESS[status] ?? 0;

  useEffect(() => {
    if (!truckRef.current || !trackRef.current) return;
    const trackWidth = trackRef.current.offsetWidth;
    const x = (pct / 100) * (trackWidth - 24);

    gsap.to(truckRef.current, {
      x,
      duration: 1.1,
      ease: "power2.out",
    });

    let bob;
    if (status === "Dispatched") {
      bob = gsap.to(truckRef.current, {
        y: -3,
        duration: 0.5,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });
    }
    return () => bob?.kill();
  }, [pct, status]);

  const isCancelled = status === "Cancelled";

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="flex items-center gap-1 text-text">
          <MapPin className="h-3.5 w-3.5 text-teal" /> {source}
        </span>
        <span className="flex items-center gap-1 text-text-muted">
          {destination} <MapPin className="h-3.5 w-3.5 text-amber" />
        </span>
      </div>
      <div ref={trackRef} className="route-line relative h-1.5 w-full rounded-full">
        <div
          className={cn(
            "absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full",
            isCancelled ? "bg-danger" : "bg-teal"
          )}
          style={{ width: `${pct}%`, transition: "width 1.1s cubic-bezier(0.16,1,0.3,1)" }}
        />
        <div
          ref={truckRef}
          className={cn(
            "absolute -top-2 left-0 flex h-5 w-5 items-center justify-center rounded-full",
            isCancelled ? "bg-danger text-white" : "bg-amber text-base"
          )}
        >
          <Truck className="h-3 w-3" />
        </div>
      </div>
    </div>
  );
}
