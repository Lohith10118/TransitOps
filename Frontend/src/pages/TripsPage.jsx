import { useEffect, useState } from "react";
import { Plus, Play, CheckCheck, X } from "lucide-react";
import {
  getTrips, createTrip, dispatchTrip, completeTrip, cancelTrip, getDispatchableVehicles, getAssignableDrivers,
} from "@/services/api";
import { useSortableData } from "@/hooks/useSortableData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { RouteProgress } from "@/components/trip/RouteProgress";
import { DispatchTransition } from "@/components/vehicle/StatusBadge";
import { useAuth } from "@/context/AuthContext";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi"
];

const EMPTY_FORM = { source: "", destination: "", vehicleId: "", driverId: "", cargoWeight: "", distance: "" };

const TRIP_VARIANT = { Draft: "neutral", Dispatched: "amber", Completed: "teal", Cancelled: "danger" };

export default function TripsPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [dispatchingId, setDispatchingId] = useState(null);
  const [completing, setCompleting] = useState(null); // trip being completed

  function load() {
    getTrips().then((allTrips) => {
      if (user?.role === "Driver") {
        setTrips(allTrips.filter((t) => t.driver?.name === user.name));
      } else {
        setTrips(allTrips);
      }
    });
    getDispatchableVehicles().then(setVehicles);
    getAssignableDrivers().then(setDrivers);
  }
  useEffect(() => {
    if (user) load();
  }, [user]);

  const { items: sortedTrips, requestSort, sortConfig } = useSortableData(trips);

  const selectedVehicle = vehicles.find((v) => v.id === form.vehicleId);
  const cargoWeightVal = Number(form.cargoWeight) || 0;
  const capacityVal = selectedVehicle ? Number(selectedVehicle.maxLoad) : 0;
  const isOverloaded = selectedVehicle && cargoWeightVal > capacityVal;
  const overloadDiff = cargoWeightVal - capacityVal;

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);
    try {
      await createTrip({
        source: form.source, destination: form.destination,
        vehicleId: form.vehicleId, driverId: form.driverId,
        cargoWeight: Number(form.cargoWeight), distance: Number(form.distance),
      });
      setOpen(false);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDispatch(tripId) {
    setDispatchingId(tripId);
    // let the "Available -> Loading -> Moving -> On Trip" sequence play, then commit
    setTimeout(async () => {
      await dispatchTrip(tripId);
      setDispatchingId(null);
      load();
    }, 1900);
  }

  async function handleComplete(tripId, finalOdometer, fuelConsumed) {
    await completeTrip(tripId, { finalOdometer: Number(finalOdometer), fuelConsumed: Number(fuelConsumed) });
    setCompleting(null);
    load();
  }

  async function handleCancel(tripId) {
    await cancelTrip(tripId);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text">Trip Management</h1>
          <p className="text-sm text-text-muted">Draft → Dispatched → Completed / Cancelled</p>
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
            <option value="source">Source</option>
            <option value="destination">Destination</option>
            <option value="cargoWeight">Cargo Weight</option>
            <option value="distance">Distance</option>
            <option value="status">Status</option>
          </select>
          {user?.role !== "Driver" && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="h-4 w-4" /> Create trip</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Create a trip</DialogTitle></DialogHeader>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Source State</Label>
                      <select required className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                        <option value="">Select source state</option>
                        {INDIAN_STATES.map((state) => <option key={state} value={state}>{state}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Destination State</Label>
                      <select required className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })}>
                        <option value="">Select destination state</option>
                        {INDIAN_STATES.map((state) => <option key={state} value={state}>{state}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Vehicle (available only)</Label>
                      <select required className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={form.vehicleId} onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}>
                        <option value="">Select vehicle</option>
                        {vehicles.map((v) => <option key={v.id} value={v.id}>{v.name} — max {v.maxLoad}kg</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Driver (available only)</Label>
                      <select required className="h-10 w-full rounded-lg border border-hairline bg-surface-raised px-3 text-sm text-text"
                        value={form.driverId} onChange={(e) => setForm({ ...form, driverId: e.target.value })}>
                        <option value="">Select driver</option>
                        {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Cargo weight (kg)</Label>
                      <Input required type="number" value={form.cargoWeight} onChange={(e) => setForm({ ...form, cargoWeight: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Planned distance (km)</Label>
                      <Input required type="number" value={form.distance} onChange={(e) => setForm({ ...form, distance: e.target.value })} />
                    </div>
                  </div>
                  {selectedVehicle && (
                    <div className="rounded-lg border border-hairline bg-surface-raised p-3 text-xs space-y-1">
                      <div className="text-text-muted flex justify-between"><span>Vehicle Capacity:</span> <span className="font-semibold text-text">{capacityVal} kg</span></div>
                      <div className="text-text-muted flex justify-between"><span>Cargo Weight:</span> <span className="font-semibold text-text">{cargoWeightVal} kg</span></div>
                      {isOverloaded ? (
                        <div className="text-danger font-semibold border-t border-hairline pt-1.5 mt-1.5 flex items-center gap-1">
                          ✕ Capacity exceeded by {overloadDiff} kg — dispatch blocked
                        </div>
                      ) : (
                        <div className="text-teal font-semibold border-t border-hairline pt-1.5 mt-1.5">
                          ✓ Cargo weight within vehicle limits
                        </div>
                      )}
                    </div>
                  )}
                  {error && <p className="text-sm text-danger">{error}</p>}
                  <DialogFooter><Button type="submit" disabled={isOverloaded}>Create trip</Button></DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {sortedTrips.map((t) => (
          <Card key={t.id}>
            <CardContent className="p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Badge variant={TRIP_VARIANT[t.status]}>{t.status}</Badge>
                  <span className="text-sm text-text-muted">
                    {t.vehicle?.name ?? "—"} · {t.driver?.name ?? "—"} · {t.cargoWeight}kg
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {dispatchingId === t.id && <DispatchTransition playing />}
                  {t.status === "Draft" && dispatchingId !== t.id && (
                    <Button size="sm" onClick={() => handleDispatch(t.id)}><Play className="h-3.5 w-3.5" /> Dispatch</Button>
                  )}
                  {t.status === "Dispatched" && (
                    <>
                       <Button size="sm" variant="secondary" onClick={() => setCompleting(t.id)}><CheckCheck className="h-3.5 w-3.5" /> Complete</Button>
                       <Button size="sm" variant="danger" onClick={() => handleCancel(t.id)}><X className="h-3.5 w-3.5" /> Cancel</Button>
                    </>
                  )}
                </div>
              </div>

              <RouteProgress source={t.source} destination={t.destination} status={dispatchingId === t.id ? "Dispatched" : t.status} />

              {completing === t.id && (
                <CompleteTripForm
                  onSubmit={(odo, fuel) => handleComplete(t.id, odo, fuel)}
                  onCancel={() => setCompleting(null)}
                />
              )}
            </CardContent>
          </Card>
        ))}
        {sortedTrips.length === 0 && <p className="text-text-muted">No trips yet. Create your first trip above.</p>}
      </div>
    </div>
  );
}

function CompleteTripForm({ onSubmit, onCancel }) {
  const [odo, setOdo] = useState("");
  const [fuel, setFuel] = useState("");
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(odo, fuel); }}
      className="mt-4 flex flex-wrap items-end gap-3 rounded-lg border border-hairline bg-surface-raised p-3"
    >
      <div className="space-y-1">
        <Label>Final odometer (km)</Label>
        <Input required type="number" value={odo} onChange={(e) => setOdo(e.target.value)} className="w-40" />
      </div>
      <div className="space-y-1">
        <Label>Fuel consumed (L)</Label>
        <Input required type="number" value={fuel} onChange={(e) => setFuel(e.target.value)} className="w-32" />
      </div>
      <Button type="submit" size="sm">Confirm</Button>
      <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
    </form>
  );
}
