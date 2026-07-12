import { useEffect, useState } from "react";
import { Plus, AlertCircle, Wrench, CheckCircle2, Clock } from "lucide-react";
import { getMaintenance, createMaintenance, closeMaintenance, getVehicles } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const EMPTY_FORM = { vehicleId: "", type: "", cost: "", date: new Date().toISOString().slice(0, 10), notes: "" };

const MAINTENANCE_TYPES = ["Oil Change", "Engine Repair", "Tyre Replace", "Brake Service", "Transmission", "AC Repair", "Electrical", "Other"];

export default function MaintenancePage() {
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  function load() {
    getMaintenance().then(setRecords).catch((e) => console.error("Error loading maintenance:", e));
    getVehicles().then(setVehicles).catch((e) => console.error("Error loading vehicles:", e));
  }

  useEffect(load, []);

  const openRecords = records.filter((r) => r.status === "Open");
  const closedRecords = records.filter((r) => r.status === "Closed");

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await createMaintenance({ ...form, cost: Number(form.cost) });
      setSuccess(true);
      setForm(EMPTY_FORM);
      load();
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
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
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">Maintenance</h1>
        <p className="text-sm text-text-muted">Opening a record moves the vehicle to In Shop and removes it from the Dispatch pool.</p>
      </div>

      {/* Status bar — In Shop progress */}
      <div className="rounded-xl border border-hairline bg-surface p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-text-muted uppercase tracking-wide">Vehicle Maintenance Status</span>
          <span className="text-xs text-text-muted">{openRecords.length} In Shop → <span className="text-teal">{closedRecords.length} Resolved</span></span>
        </div>
        <div className="flex gap-4">
          {vehicles.map((v) => {
            const inShop = v.status === "In Shop";
            const onTrip = v.status === "On Trip";
            return (
              <div key={v.id} className="flex items-center gap-1.5 text-xs">
                <span className={`h-2 w-2 rounded-full ${inShop ? "bg-danger" : onTrip ? "bg-amber" : "bg-teal"}`} />
                <span className="text-text-muted">{v.name || v.regNo}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Left panel: Service Log */}
        <div className="lg:col-span-3 space-y-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold uppercase tracking-wide text-text-muted">Log In Service Record</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-hairline">
                {/* Header row */}
                <div className="grid grid-cols-[2fr_1.5fr_1fr_80px] gap-3 px-4 py-2 text-xs font-medium text-text-muted uppercase tracking-wide bg-surface-raised">
                  <span>Vehicle</span>
                  <span>Service Type</span>
                  <span>Cost</span>
                  <span>Status</span>
                </div>

                {records.length === 0 && (
                  <div className="py-10 text-center text-sm text-text-muted">No maintenance records yet.</div>
                )}

                {records.map((r) => (
                  <div key={r.id} className="grid grid-cols-[2fr_1.5fr_1fr_80px] gap-3 items-center px-4 py-3 hover:bg-surface-raised/50 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-text">{r.vehicle?.name ?? "—"}</p>
                      <p className="text-xs text-text-muted font-mono">{r.vehicle?.regNo}</p>
                    </div>
                    <span className="text-sm text-text">{r.type}</span>
                    <span className="font-mono text-sm text-text">₹{Number(r.cost).toLocaleString()}</span>
                    <div className="flex items-center justify-between gap-2">
                      {r.status === "Open" ? (
                        <button
                          onClick={() => handleClose(r.id)}
                          className="rounded-lg bg-amber/10 border border-amber/30 px-2.5 py-1 text-xs font-semibold text-amber hover:bg-amber hover:text-base transition-colors"
                        >
                          Close
                        </button>
                      ) : (
                        <span className="flex items-center gap-1 rounded-lg bg-teal-dim px-2.5 py-1 text-xs font-semibold text-teal">
                          <CheckCircle2 className="h-3 w-3" />
                          Done
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right panel: New Record Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wide text-text-muted flex items-center gap-2">
                <Wrench className="h-4 w-4 text-amber" />
                Service Log
              </CardTitle>
            </CardHeader>
            <CardContent>
              {success && (
                <div className="mb-4 flex items-center gap-2 rounded-lg border border-teal/30 bg-teal-dim px-3 py-2 text-sm text-teal">
                  <CheckCircle2 className="h-4 w-4" />
                  Record logged. Vehicle moved to In Shop.
                </div>
              )}
              <form onSubmit={handleCreate} className="space-y-3">
                <div className="space-y-1.5">
                  <Label>Vehicle</Label>
                  <select
                    required
                    className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text focus:border-teal/50 focus:outline-none"
                    value={form.vehicleId}
                    onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
                  >
                    <option value="">Select vehicle…</option>
                    {vehicles.filter((v) => v.status !== "Retired").map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name || v.regNo} — {v.status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Service Type</Label>
                  <select
                    required
                    className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text focus:border-teal/50 focus:outline-none"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="">Select type…</option>
                    {MAINTENANCE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Cost (₹)</Label>
                    <Input required type="number" min="0" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} placeholder="5000" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Date</Label>
                    <Input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Notes <span className="text-text-muted">(optional)</span></Label>
                  <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Replace front brake pads…" />
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-dim px-3 py-2 text-sm text-danger">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={saving}>
                  {saving ? (
                    <span className="flex items-center gap-2"><Clock className="h-4 w-4 animate-spin" /> Saving…</span>
                  ) : (
                    <span className="flex items-center gap-2"><Plus className="h-4 w-4" /> Log Service Record</span>
                  )}
                </Button>
              </form>

              <div className="mt-5 rounded-lg border border-amber/20 bg-amber/5 p-3">
                <p className="text-xs text-text-muted">
                  <span className="font-semibold text-amber">Note:</span> In Shop vehicles are removed from the Dispatch pool until maintenance is closed.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
