import { useEffect, useState } from "react";
import { Plus, AlertCircle } from "lucide-react";
import { getMaintenance, createMaintenance, closeMaintenance, getVehicles } from "@/services/api";
import { useSortableData } from "@/hooks/useSortableData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { GearSpinner } from "@/components/maintenance/GearSpinner";

const EMPTY_FORM = { vehicleId: "", type: "", cost: "", date: new Date().toISOString().slice(0, 10), notes: "" };

export default function MaintenancePage() {
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);

  function load() {
    getMaintenance().then(setRecords).catch(err => console.error("Error loading maintenance:", err));
    getVehicles().then(setVehicles).catch(err => console.error("Error loading vehicles:", err));
  }

  useEffect(load, []);

  const { items: sortedRecords, requestSort, sortConfig } = useSortableData(records);

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    try {
      await createMaintenance({ ...form, cost: Number(form.cost) });
      setOpen(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleClose(id) {
    try {
      await closeMaintenance(id);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Maintenance</h1>
          <p className="text-sm text-text-muted">Opening a record moves the vehicle to In Shop and pulls it from dispatch.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={sortConfig?.key || ""}
            onChange={(e) => {
              if (e.target.value) {
                requestSort(e.target.value);
              }
            }}
            className="h-9 rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
          >
            <option value="">Sort by...</option>
            <option value="vehicle.name">Vehicle Name</option>
            <option value="type">Type</option>
            <option value="cost">Cost</option>
            <option value="date">Date</option>
            <option value="status">Status</option>
          </select>
          <Dialog open={open} onOpenChange={(val) => { setOpen(val); if (!val) setError(null); }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4" /> Log maintenance</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>New maintenance record</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Vehicle</Label>
                  <select required className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                    value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}>
                    <option value="">Select vehicle</option>
                    {vehicles.filter((v) => v.status !== "Retired").map((v) => <option key={v.id} value={v.id}>{v.name} ({v.regNo}) — {v.status}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Type</Label>
                    <Input required value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} placeholder="Oil Change" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Cost (₹)</Label>
                    <Input required type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
                  </div>
                  <div className="space-y-1.5 col-span-2">
                    <Label>Date</Label>
                    <Input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                  </div>
                  <div className="space-y-1.5 col-span-2">
                    <Label>Notes</Label>
                    <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Replace front brake pads" />
                  </div>
                </div>
                {error && (
                  <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-dim px-3 py-2 text-sm text-danger">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}
                <DialogFooter><Button type="submit">Save record</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {sortedRecords.map((r) => (
          <Card key={r.id}>
            <CardContent className="flex items-center justify-between p-5">
              <div className="flex items-center gap-4">
                <GearSpinner spinning={r.status === "Open"} size="sm" />
                <div>
                  <p className="font-semibold text-text">{r.type}</p>
                  <p className="text-xs text-text-muted">{r.vehicle?.name} ({r.vehicle?.regNo}) · ₹{r.cost.toLocaleString()}</p>
                  {r.notes && <p className="mt-0.5 text-xs text-text-muted italic">{r.notes}</p>}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={r.status === "Open" ? "danger" : "teal"}>{r.status}</Badge>
                {r.status === "Open" && (
                  <Button size="sm" variant="secondary" onClick={() => handleClose(r.id)}>Close</Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {sortedRecords.length === 0 && <p className="text-text-muted">No maintenance records yet.</p>}
      </div>
    </div>
  );
}
