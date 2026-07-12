import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Truck, CheckCircle2, Wrench, Route, Users, Gauge } from "lucide-react";
import { getDashboardStats, getVehicles, getTrips } from "@/services/api";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { FleetHealthBar } from "@/components/dashboard/FleetHealthBar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

import DriverDashboard from "./dashboards/DriverDashboard";
import SafetyDashboard from "./dashboards/SafetyDashboard";
import FinanceDashboard from "./dashboards/FinanceDashboard";

export default function DashboardPage() {
  const { user } = useAuth();

  switch (user?.role) {
    case "Driver":
      return <DriverDashboard />;
    case "Safety Officer":
      return <SafetyDashboard />;
    case "Financial Analyst":
      return <FinanceDashboard />;
    case "Fleet Manager":
    default:
      return <FleetManagerDashboard />;
  }
}

const REGION_OPTIONS = ["All Regions", "Hyderabad", "Vijayawada", "Warangal"];

function FleetManagerDashboard() {
  const [stats, setStats] = useState(null);
  const [region, setRegion] = useState("All Regions");
  const [vehicles, setVehicles] = useState([]);
  const [trend, setTrend] = useState([]);

  useEffect(() => {
    getDashboardStats().then(setStats);
    getVehicles().then(setVehicles);
    getTrips().then((trips) => {
      // synthetic weekly utilization trend for the self-drawing chart
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      setTrend(days.map((d, i) => ({ day: d, utilization: 40 + Math.round(Math.sin(i) * 15) + i * 3 })));
    });
  }, []);

  const filteredVehicles = region === "All Regions" ? vehicles : vehicles.filter((v) => v.region === region);

  if (!stats) {
    return <div className="p-8 text-text-muted">Loading dashboard…</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Fleet Command Center</h1>
          <p className="text-sm text-text-muted">Live overview of vehicles, drivers, and trips.</p>
        </div>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="h-9 rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
        >
          {REGION_OPTIONS.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard index={0} label="Active Vehicles" value={stats.activeVehicles} icon={Truck} accent="teal" />
        <KpiCard index={1} label="Available Vehicles" value={stats.availableVehicles} icon={CheckCircle2} accent="teal" />
        <KpiCard index={2} label="In Maintenance" value={stats.inMaintenance} icon={Wrench} accent="danger" />
        <KpiCard index={3} label="Active Trips" value={stats.activeTrips} icon={Route} accent="amber" />
        <KpiCard index={4} label="Pending Trips" value={stats.pendingTrips} icon={Route} accent="violet" />
        <KpiCard index={5} label="Drivers On Duty" value={stats.driversOnDuty} icon={Users} accent="teal" />
        <KpiCard index={6} label="Fleet Utilization" value={stats.utilization} suffix="%" icon={Gauge} accent="amber" />
        <KpiCard index={7} label="Vehicles (filtered)" value={filteredVehicles.length} icon={Truck} accent="violet" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Fleet Health</CardTitle></CardHeader>
          <CardContent>
            <FleetHealthBar data={stats.fleetHealth} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader><CardTitle>Utilization Trend (7 days)</CardTitle></CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="utilGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-teal)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--color-teal)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-hairline)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} width={30} />
                <Tooltip
                  contentStyle={{ background: "var(--color-surface-raised)", border: "1px solid var(--color-hairline)", borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: "var(--color-text)" }}
                />
                <Area
                  type="monotone"
                  dataKey="utilization"
                  stroke="var(--color-teal)"
                  strokeWidth={2}
                  fill="url(#utilGradient)"
                  isAnimationActive
                  animationDuration={1200}
                  animationEasing="ease-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
