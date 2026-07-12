import { Progress } from "@/components/ui/progress";

export function FleetHealthBar({ data }) {
  return (
    <div className="space-y-4">
      {data.map((row, i) => (
        <div key={row.label}>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="text-text-muted">{row.label}</span>
            <span className="font-mono text-text">{row.pct}%</span>
          </div>
          <Progress value={row.pct} color={row.color} delay={i * 150} />
        </div>
      ))}
    </div>
  );
}
