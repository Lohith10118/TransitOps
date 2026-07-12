import { useEffect, useState } from "react";
import { Plus, AlertCircle } from "lucide-react";
import { getVehicles, createVehicle, updateVehicleStatus } from "@/services/api";
import { VEHICLE_STATUSES } from "@/data/mockData";
import { useSortableData } from "@/hooks/useSortableData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/vehicle/StatusBadge";
import { useAuth } from "@/context/AuthContext";

const EMPTY_FORM = { regNo: "", name: "", type: "Van", maxLoad: "", odometer: "0", cost: "", region: "Hyderabad", fuelType: "Diesel" };

export default function VehiclesPage() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);

  const canModify = user?.role === "Fleet Manager";

  function load() {
    getVehicles().then(setVehicles).catch(err => console.error("Error loading vehicles:", err));
  }

  useEffect(() => {
    if (user) load();
  }, [user]);

  const filtered = statusFilter === "All" ? vehicles : vehicles.filter((v) => v.status === statusFilter);
  const { items: sortedItems, requestSort, sortConfig } = useSortableData(filtered);

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    try {
      await createVehicle({
        regNo: form.regNo, name: form.name, type: form.type,
        maxLoad: Number(form.maxLoad) || 0, odometer: Number(form.odometer) || 0,
        cost: Number(form.cost) || 0, region: form.region,
        fuelType: form.fuelType
      });
      setOpen(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(vehicleId, newStatus) {
    try {
      await updateVehicleStatus(vehicleId, newStatus);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Vehicle Registry</h1>
          <p className="text-sm text-text-muted">Master list of fleet assets and their lifecycle status.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
          >
            <option>All</option>
            {VEHICLE_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          {canModify && (
            <Dialog open={open} onOpenChange={(val) => { setOpen(val); if (!val) setError(null); }}>
              <DialogTrigger asChild>
                <Button><Plus className="h-4 w-4" /> Register vehicle</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Register a vehicle</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Registration number</Label>
                      <Input required value={form.regNo} onChange={(e) => setForm({ ...form, regNo: e.target.value })} placeholder="TS-09-AB-1204" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Name / model</Label>
                      <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Van-05" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Type</Label>
                      <select
                        className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={form.type}
                        onChange={(e) => setForm({ ...form, type: e.target.value })}
                      >
                        {["Van", "Truck", "Bus"].map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Fuel Type</Label>
                      <select
                        className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={form.fuelType}
                        onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
                      >
                        {["Diesel", "Petrol"].map((f) => <option key={f}>{f}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Max load (kg)</Label>
                      <Input required type="number" value={form.maxLoad} onChange={(e) => setForm({ ...form, maxLoad: e.target.value })} placeholder="1500" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Acquisition cost (₹)</Label>
                      <Input required type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} placeholder="1200000" />
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <Label>Region</Label>
                      <select
                        className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={form.region}
                        onChange={(e) => setForm({ ...form, region: e.target.value })}
                      >
                        {["Hyderabad", "Vijayawada", "Warangal"].map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                  </div>
                  {error && (
                    <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-dim px-3 py-2 text-sm text-danger">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {error}
                    </div>
                  )}
                  <DialogFooter>
                    <Button type="submit">Save vehicle</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("regNo")}>
                Reg. Number {sortConfig?.key === "regNo" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("name")}>
                Name {sortConfig?.key === "name" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("type")}>
                Type {sortConfig?.key === "type" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("fuelType")}>
                Fuel {sortConfig?.key === "fuelType" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("maxLoad")}>
                Capacity {sortConfig?.key === "maxLoad" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("odometer")}>
                Odometer {sortConfig?.key === "odometer" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("cost")}>
                Acq. Cost {sortConfig?.key === "cost" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("status")}>
                Status {sortConfig?.key === "status" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedItems.map((v) => (
              <TableRow key={v.id}>
                <TableCell className="font-mono text-xs">{v.regNo}</TableCell>
                <TableCell className="font-semibold">{v.name}</TableCell>
                <TableCell>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    v.type === 'Truck' ? 'bg-violet/10 text-violet' :
                    v.type === 'Bus' ? 'bg-amber/10 text-amber' :
                    'bg-teal/10 text-teal'
                  }`}>{v.type || 'Van'}</span>
                </TableCell>
                <TableCell className="font-mono text-xs">{v.fuelType || 'Diesel'}</TableCell>
                <TableCell className="font-mono">{v.maxLoad ? `${Number(v.maxLoad).toLocaleString()} kg` : '—'}</TableCell>
                <TableCell className="font-mono">{Number(v.odometer).toLocaleString()} km</TableCell>
                <TableCell className="font-mono text-xs">₹{v.cost ? Number(v.cost).toLocaleString() : '—'}</TableCell>
                <TableCell>
                  {canModify ? (
                    <select
                      value={v.status}
                      onChange={(e) => handleStatusChange(v.id, e.target.value)}
                      className="h-8 rounded-lg border border-hairline bg-surface-raised px-2 text-xs text-text transition-colors hover:border-teal/30"
                    >
                      {VEHICLE_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  ) : (
                    <StatusBadge status={v.status} kind="vehicle" />
                  )}
                </TableCell>
              </TableRow>
            ))}
            {sortedItems.length === 0 && (
              <TableRow><TableCell colSpan={8} className="py-8 text-center text-text-muted">No vehicles match this filter.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
      <p className="text-xs text-text-muted">
        Note: Registration numbers must be unique. Retired and In Shop vehicles are hidden from the Dispatch pool.
      </p>
    </div>
  );
}
