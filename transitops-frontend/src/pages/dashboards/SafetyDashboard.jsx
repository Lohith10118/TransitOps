import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getDrivers, getVehicles, getMaintenance } from "@/services/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, AlertTriangle, CheckCircle, Wrench, Users, Shield } from "lucide-react";

export default function SafetyDashboard() {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDrivers(), getVehicles(), getMaintenance()]).then(
      ([driversData, vehiclesData, maintenanceData]) => {
        setDrivers(driversData);
        setVehicles(vehiclesData);
        setMaintenance(maintenanceData);
        setLoading(false);
      }
    );
  }, []);

  if (loading) {
    return <div className="p-8 text-text-muted">Loading safety dashboard…</div>;
  }

  // Calculate Metrics
  const avgSafetyScore = Math.round(
    drivers.reduce((acc, d) => acc + (d.safetyScore || 0), 0) / drivers.length
  );
  
  const suspendedCount = drivers.filter((d) => d.status === "Suspended").length;
  
  const isExpired = (expiryStr) => new Date(expiryStr) < new Date();
  const isExpiringSoon = (expiryStr) => {
    const diff = new Date(expiryStr) - new Date();
    const days = diff / (1000 * 60 * 60 * 24);
    return days >= 0 && days <= 30;
  };

  const expiredLicenses = drivers.filter((d) => isExpired(d.licenseExpiry)).length;
  const expiringSoonLicenses = drivers.filter((d) => isExpiringSoon(d.licenseExpiry)).length;
  const inMaintenanceCount = vehicles.filter((v) => v.status === "In Shop").length;

  const openMaintenance = maintenance.filter((m) => m.status === "Open");

  return (
    <div className="space-y-6">
      {/* Welcome & Title */}
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">Safety & Compliance Hub</h1>
        <p className="text-sm text-text-muted">Welcome back, {user?.name}. Monitor license compliance, vehicle service states, and driver safety scores.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard index={0} label="Avg Fleet Safety" value={avgSafetyScore} suffix="%" icon={Shield} accent="teal" />
        <KpiCard index={1} label="Suspended Drivers" value={suspendedCount} icon={ShieldAlert} accent="danger" />
        <KpiCard index={2} label="Expired Licenses" value={expiredLicenses} icon={AlertTriangle} accent="danger" />
        <KpiCard index={3} label="Vehicles In Shop" value={inMaintenanceCount} icon={Wrench} accent="amber" />
      </div>

      {/* Alerts and Monitoring Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Driver Compliance List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Driver License compliance</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-hairline text-xs font-semibold uppercase tracking-wider text-text-muted">
                    <th className="px-5 py-3.5">Driver</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Expiry Date</th>
                    <th className="px-5 py-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {drivers.map((d) => {
                    const expired = isExpired(d.licenseExpiry);
                    const expiringSoon = isExpiringSoon(d.licenseExpiry);
                    
                    return (
                      <tr key={d.id} className="hover:bg-surface-raised/40">
                        <td className="px-5 py-4 font-medium text-text">{d.name}</td>
                        <td className="px-5 py-4 font-mono text-text-muted">{d.licenseCategory}</td>
                        <td className="px-5 py-4 font-mono text-text">{d.licenseExpiry}</td>
                        <td className="px-5 py-4 text-right">
                          {expired ? (
                            <Badge variant="danger">Expired</Badge>
                          ) : expiringSoon ? (
                            <Badge variant="amber">Expiring Soon</Badge>
                          ) : (
                            <Badge variant="teal">Valid</Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Maintenance / Vehicle Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Active Shop Work Orders ({openMaintenance.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            {openMaintenance.length > 0 ? (
              <div className="space-y-4">
                {openMaintenance.map((m) => (
                  <div key={m.id} className="flex items-start gap-4 rounded-lg border border-hairline p-4 hover:border-teal/30">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-danger-dim text-danger">
                      <Wrench className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-text">{m.vehicle?.name || "Vehicle"}</p>
                        <span className="font-mono text-xs text-text-muted">{m.date}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-text-muted"><strong className="text-text">Type:</strong> {m.type}</p>
                      <p className="mt-1 truncate text-xs text-text-muted">{m.notes || "No notes provided"}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <CheckCircle className="mx-auto h-12 w-12 text-teal opacity-50" />
                <h3 className="mt-4 text-sm font-semibold text-text">All Vehicles Clear</h3>
                <p className="mt-1 text-xs text-text-muted">No open maintenance cases on the floor.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
