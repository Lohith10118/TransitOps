import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getFuelLogs, getExpenses, getVehicles, getMaintenance } from "@/services/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { KpiCard } from "@/components/dashboard/KpiCard";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, Cell
} from "recharts";
import { IndianRupee, Fuel, Receipt, TrendingUp, Landmark } from "lucide-react";

export default function FinanceDashboard() {
  const { user } = useAuth();
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getFuelLogs(), getExpenses(), getVehicles(), getMaintenance()]).then(
      ([fuel, exp, veh, maint]) => {
        setFuelLogs(fuel);
        setExpenses(exp);
        setVehicles(veh);
        setMaintenance(maint);
        setLoading(false);
      }
    );
  }, []);

  if (loading) {
    return <div className="p-8 text-text-muted">Loading financial dashboard…</div>;
  }

  // Calculate Metrics
  const totalFuelCost = fuelLogs.reduce((acc, log) => acc + (log.cost || 0), 0);
  const totalExpenseCost = expenses.reduce((acc, exp) => acc + (exp.amount || 0), 0);
  const totalMaintCost = maintenance.reduce((acc, m) => acc + (m.cost || 0), 0);
  
  const grandTotalCost = totalFuelCost + totalExpenseCost + totalMaintCost;
  
  // Aggregate operational cost per vehicle type/name for chart
  const vehicleCostData = vehicles.map((v) => {
    const fuelVal = fuelLogs.filter((f) => f.vehicleId === v.id).reduce((s, f) => s + f.cost, 0);
    const maintVal = maintenance.filter((m) => m.vehicleId === v.id).reduce((s, m) => s + m.cost, 0);
    const expVal = expenses.filter((e) => e.vehicleId === v.id).reduce((s, e) => s + e.amount, 0);
    return {
      name: v.name,
      Fuel: fuelVal,
      Maintenance: maintVal,
      Expenses: expVal,
      Total: fuelVal + maintVal + expVal
    };
  }).filter(v => v.Total > 0);

  // Category summary data
  const categoryData = [
    { name: "Fuel", value: totalFuelCost, color: "var(--color-teal)" },
    { name: "Maintenance", value: totalMaintCost, color: "var(--color-danger)" },
    { name: "Other Expenses", value: totalExpenseCost, color: "var(--color-amber)" }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">Financial Analytics Hub</h1>
        <p className="text-sm text-text-muted">Welcome back, {user?.name}. Monitor operational expenses, fuel costs, and maintenance budgets.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard index={0} label="Grand Total Costs" value={grandTotalCost} prefix="₹" icon={Landmark} accent="teal" />
        <KpiCard index={1} label="Total Fuel Cost" value={totalFuelCost} prefix="₹" icon={Fuel} accent="teal" />
        <KpiCard index={2} label="Maintenance Budget" value={totalMaintCost} prefix="₹" icon={IndianRupee} accent="danger" />
        <KpiCard index={3} label="Other Expenses" value={totalExpenseCost} prefix="₹" icon={Receipt} accent="amber" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Cost distribution by vehicle */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Operational Costs by Vehicle</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vehicleCostData}>
                <CartesianGrid stroke="var(--color-hairline)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} width={50} tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  contentStyle={{ background: "var(--color-surface-raised)", border: "1px solid var(--color-hairline)", borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: "var(--color-text)" }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, null]}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Fuel" stackId="a" fill="var(--color-teal)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Maintenance" stackId="a" fill="var(--color-danger)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Expenses" stackId="a" fill="var(--color-amber)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cost breakdown by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Expense Categories</CardTitle>
          </CardHeader>
          <CardContent className="h-72 flex flex-col justify-between">
            <ResponsiveContainer width="100%" height="70%">
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid stroke="var(--color-hairline)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="var(--color-text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" stroke="var(--color-text)" fontSize={11} tickLine={false} axisLine={false} width={90} />
                <Tooltip
                  contentStyle={{ background: "var(--color-surface-raised)", border: "1px solid var(--color-hairline)", borderRadius: 8, fontSize: 11 }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, null]}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {categoryData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="space-y-2 pt-2 border-t border-hairline">
              {categoryData.map((c) => {
                const pct = grandTotalCost ? Math.round((c.value / grandTotalCost) * 100) : 0;
                return (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-text-muted">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                      {c.name}
                    </span>
                    <span className="font-semibold text-text">₹{c.value.toLocaleString()} ({pct}%)</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
