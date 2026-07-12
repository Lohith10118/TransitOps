import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Loader2, Truck } from "lucide-react";

const VEHICLE_VARIANT = {
  Available: "teal",
  "On Trip": "amber",
  "In Shop": "violet",
  Retired: "neutral",
};

const DRIVER_VARIANT = {
  Available: "teal",
  "On Trip": "amber",
  "Off Duty": "neutral",
  Suspended: "danger",
};

export function StatusBadge({ status, kind = "vehicle" }) {
  const variant = (kind === "vehicle" ? VEHICLE_VARIANT : DRIVER_VARIANT)[status] ?? "neutral";
  return <Badge variant={variant}>{status}</Badge>;
}

// Plays "Available -> Loading... -> Moving... -> On Trip" once, then settles.
// Used right at the moment a dispatcher clicks Dispatch.
export function DispatchTransition({ playing, onDone }) {
  const [step, setStep] = useState(0);
  const stages = [
    { label: "Available", icon: null, variant: "teal" },
    { label: "Loading...", icon: Loader2, variant: "neutral", spin: true },
    { label: "Moving...", icon: Truck, variant: "amber" },
    { label: "On Trip", icon: null, variant: "amber" },
  ];

  useEffect(() => {
    if (!playing) {
      setStep(0);
      return;
    }
    const timings = [0, 500, 1100, 1800];
    const timers = timings.map((t, i) => setTimeout(() => setStep(i), t));
    const done = setTimeout(() => onDone?.(), 2200);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(done);
    };
  }, [playing, onDone]);

  const current = stages[step];
  const Icon = current.icon;

  return (
    <span className="inline-flex items-center gap-1.5 transition-all duration-300">
      <Badge variant={current.variant} dot={!Icon}>
        {Icon && <Icon className={Icon === Loader2 ? "h-3 w-3 animate-spin" : "h-3 w-3"} />}
        {current.label}
      </Badge>
    </span>
  );
}
