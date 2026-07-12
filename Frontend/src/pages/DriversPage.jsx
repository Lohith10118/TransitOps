import { useEffect, useState } from "react";
import { Plus, AlertTriangle, AlertCircle } from "lucide-react";
import { getDrivers, createDriver, updateDriverStatus } from "@/services/api";
import { DRIVER_STATUSES } from "@/data/mockData";
import { useSortableData } from "@/hooks/useSortableData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/vehicle/StatusBadge";
import { useAuth } from "@/context/AuthContext";

const EMPTY_FORM = { name: "", licenseNo: "", licenseCategory: "LMV", licenseExpiry: "", contact: "" };

function isExpiringSoon(dateStr) {
  if (!dateStr) return false;
  const days = (new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24);
  return days < 60;
}

export default function DriversPage() {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);

  const canModify = user?.role === "Fleet Manager" || user?.role === "Safety Officer";

  function load() {
    getDrivers().then(setDrivers).catch(err => console.error("Error loading drivers:", err));
  }

  useEffect(load, []);

  const filtered = statusFilter === "All" ? drivers : drivers.filter((d) => d.status === statusFilter);
  const { items: sortedItems, requestSort, sortConfig } = useSortableData(filtered);

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    try {
      await createDriver(form);
      setOpen(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(driverId, newStatus) {
    try {
      await updateDriverStatus(driverId, newStatus);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Driver Management</h1>
          <p className="text-sm text-text-muted">Profiles, license validity, and safety scores.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
          >
            <option>All</option>
            {DRIVER_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          {canModify && (
            <Dialog open={open} onOpenChange={(val) => { setOpen(val); if (!val) setError(null); }}>
              <DialogTrigger asChild>
                <Button><Plus className="h-4 w-4" /> Add driver</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add a driver</DialogTitle></DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5 col-span-2">
                      <Label>Full name</Label>
                      <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Dan Driver" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>License number</Label>
                      <Input required value={form.licenseNo} onChange={(e) => setForm({ ...form, licenseNo: e.target.value })} placeholder="DL-12345678" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>License category</Label>
                      <select
                        className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={form.licenseCategory}
                        onChange={(e) => setForm({ ...form, licenseCategory: e.target.value })}
                      >
                        {["LMV", "HMV"].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>License expiry</Label>
                      <Input required type="date" value={form.licenseExpiry} onChange={(e) => setForm({ ...form, licenseExpiry: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Contact number</Label>
                      <Input required value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="+91 9876543210" />
                    </div>
                  </div>
                  {error && (
                    <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-dim px-3 py-2 text-sm text-danger">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {error}
                    </div>
                  )}
                  <DialogFooter><Button type="submit">Save driver</Button></DialogFooter>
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
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("name")}>
                Name {sortConfig?.key === "name" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("licenseNo")}>
                License {sortConfig?.key === "licenseNo" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("licenseExpiry")}>
                Expiry {sortConfig?.key === "licenseExpiry" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("contact")}>
                Contact {sortConfig?.key === "contact" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("safetyScore")}>
                Safety Score {sortConfig?.key === "safetyScore" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
              <TableHead className="cursor-pointer select-none hover:text-text transition-colors" onClick={() => requestSort("status")}>
                Status {sortConfig?.key === "status" ? (sortConfig.direction === "ascending" ? "▲" : "▼") : ""}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedItems.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-semibold">{d.name}</TableCell>
                <TableCell className="font-mono text-xs">{d.licenseNo} · {d.licenseCategory}</TableCell>
                <TableCell>
                  <span className={isExpiringSoon(d.licenseExpiry) ? "flex items-center gap-1 text-danger" : "text-text-muted"}>
                    {isExpiringSoon(d.licenseExpiry) && <AlertTriangle className="h-3.5 w-3.5" />}
                    {new Date(d.licenseExpiry).toLocaleDateString()}
                  </span>
                </TableCell>
                <TableCell className="font-mono text-xs">{d.contact}</TableCell>
                <TableCell className="w-32">
                  <div className="flex items-center gap-2">
                    <Progress value={d.safetyScore} color={d.safetyScore > 80 ? "var(--color-teal)" : d.safetyScore > 60 ? "var(--color-amber)" : "var(--color-danger)"} className="w-16" />
                    <span className="font-mono text-xs">{d.safetyScore}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {canModify ? (
                    <select
                      value={d.status}
                      onChange={(e) => handleStatusChange(d.id, e.target.value)}
                      className="h-8 rounded-lg border border-hairline bg-surface-raised px-2 text-xs text-text transition-colors hover:border-teal/30"
                    >
                      {DRIVER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  ) : (
                    <StatusBadge status={d.status} kind="driver" />
                  )}
                </TableCell>
              </TableRow>
            ))}
            {sortedItems.length === 0 && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-text-muted">No drivers match this filter.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
