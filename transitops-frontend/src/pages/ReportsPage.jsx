import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { getVehicles, getTrips, getFuelLogs, getMaintenance, getExpenses } from "@/services/api";
import { useSortableData } from "@/hooks/useSortableData";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

export default function ReportsPage() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    Promise.all([getVehicles(), getTrips(), getFuelLogs(), getMaintenance(), getExpenses()]).then(
      ([vehicles, trips, fuelLogs, maintenance, expenses]) => {
        const computed = vehicles.map((v) => {
          const vFuel = fuelLogs.filter((f) => f.vehicleId === v.id);
          const vMaint = maintenance.filter((m) => m.vehicleId === v.id);
          const vExpenses = expenses.filter((e) => e.vehicleId === v.id);
          const vTrips = trips.filter((t) => t.vehicleId === v.id && t.status === "Completed");

          const totalFuelL = vFuel.reduce((s, f) => s + f.liters, 0);
          const totalFuelCost = vFuel.reduce((s, f) => s + f.cost, 0);
          const totalMaintCost = vMaint.reduce((s, m) => s + m.cost, 0);
          const totalExpenseCost = vExpenses.reduce((s, e) => s + e.amount, 0);
          const totalDistance = vTrips.reduce((s, t) => s + (t.distance || 0), 0);
          const fuelEfficiency = totalFuelL > 0 ? +(totalDistance / totalFuelL).toFixed(2) : 0;
          const operationalCost = totalFuelCost + totalMaintCost + totalExpenseCost;
          // Revenue is estimated at ₹18/km per completed trip distance (placeholder until billing data exists)
          const revenue = totalDistance * 18;
          const roi = v.cost > 0 ? +(((revenue - (totalMaintCost + totalFuelCost)) / v.cost) * 100).toFixed(1) : 0;

          return { ...v, fuelEfficiency, operationalCost, roi, revenue };
        });
        setRows(computed);
      }
    );
  }, []);

  const { items: sortedRows, requestSort, sortConfig } = useSortableData(rows);

  function exportCsv() {
    const header = ["Registration", "Name", "Fuel Efficiency (km/L)", "Operational Cost (₹)", "Revenue (₹)", "ROI (%)"];
    const lines = rows.map((r) => [r.regNo, r.name, r.fuelEfficiency, r.operationalCost, r.revenue, r.roi].join(","));
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transitops-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Reports & Analytics</h1>
          <p className="text-sm text-text-muted">Fuel efficiency, operational cost, and ROI by vehicle.</p>
        </div>
        <Button variant="secondary" onClick={exportCsv}><Download className="h-4 w-4" /> Export CSV</Button>
      </div>

      <Card>
        <CardHeader><CardTitle>Operational Cost by Vehicle</CardTitle></CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows}>
              <CartesianGrid stroke="var(--color-hairline)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} width={40} />
              <Tooltip contentStyle={{ background: "var(--color-surface-raised)", border: "1px solid var(--color-hairline)", borderRadius: 8, fontSize: 12 }} labelStyle={{ color: "var(--color-text)" }} />
              <Bar dataKey="operationalCost" fill="var(--color-amber)" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={1000} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("name")}>
                Vehicle {sortConfig?.key === "name" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("fuelEfficiency")}>
                Fuel Efficiency {sortConfig?.key === "fuelEfficiency" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("operationalCost")}>
                Operational Cost {sortConfig?.key === "operationalCost" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("revenue")}>
                Est. Revenue {sortConfig?.key === "revenue" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("roi")}>
                ROI {sortConfig?.key === "roi" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedRows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.name} <span className="text-text-muted font-mono text-xs">({r.regNo})</span></TableCell>
                <TableCell className="font-mono">{r.fuelEfficiency ? `${r.fuelEfficiency} km/L` : "—"}</TableCell>
                <TableCell className="font-mono">₹{r.operationalCost.toLocaleString()}</TableCell>
                <TableCell className="font-mono">₹{r.revenue.toLocaleString()}</TableCell>
                <TableCell className={`font-mono ${r.roi >= 0 ? "text-teal" : "text-danger"}`}>{r.roi}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <p className="text-xs text-text-muted">
        Note: revenue is estimated at ₹18/km on completed trips as a placeholder — swap in real billing data once available from the backend.
      </p>
    </div>
  );
}
