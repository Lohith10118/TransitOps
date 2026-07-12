import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getTrips, getCurrentDriverProfile, completeTrip } from "@/services/api";
import { RouteProgress } from "@/components/trip/RouteProgress";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Shield, MapPin, CheckCheck, Award, FileText, Milestone } from "lucide-react";

export default function DriverDashboard() {
  const { user } = useAuth();
  const [driverProfile, setDriverProfile] = useState(null);
  const [activeTrip, setActiveTrip] = useState(null);
  const [completedTripsCount, setCompletedTripsCount] = useState(0);
  const [totalKm, setTotalKm] = useState(0);
  const [completing, setCompleting] = useState(false);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    Promise.all([getCurrentDriverProfile(), getTrips()]).then(([profile, trips]) => {
      setDriverProfile(profile);

      if (profile) {
        // Find driver's trips
        const myTrips = trips.filter((t) => t.driverId === profile.id);
        
        // Active trip
        const active = myTrips.find((t) => t.status === "Dispatched");
        setActiveTrip(active);

        // Completed trips count & distance
        const completed = myTrips.filter((t) => t.status === "Completed");
        setCompletedTripsCount(completed.length);
        
        const km = completed.reduce((sum, t) => sum + (t.distance || 0), 0);
        setTotalKm(km);
      }
      setLoading(false);
    }).catch(err => {
      console.error("Error loading driver dashboard:", err);
      setLoading(false);
    });
  }

  useEffect(() => {
    if (user) load();
  }, [user]);

  async function handleComplete(finalOdometer, fuelConsumed) {
    if (!activeTrip) return;
    try {
      await completeTrip(activeTrip.id, {
        finalOdometer: Number(finalOdometer),
        fuelConsumed: Number(fuelConsumed)
      });
      setCompleting(false);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) {
    return <div className="p-8 text-text-muted">Loading driver dashboard…</div>;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">Driver Command Center</h1>
        <p className="text-sm text-text-muted">Welcome back, {user?.name}. Always prioritize safety on the road.</p>
      </div>

      {/* Profile & KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-teal">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-dim text-teal">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">Safety Score</p>
              <p className="text-xl font-bold text-text">{driverProfile?.safetyScore ?? "—"} / 100</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-dim text-amber">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">License Class</p>
              <p className="text-xl font-bold text-text">{driverProfile?.licenseCategory ?? "—"}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-violet">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-dim text-violet">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">Completed Trips</p>
              <p className="text-xl font-bold text-text">{completedTripsCount} Trips</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-teal">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-dim text-teal">
              <Milestone className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-text-muted">Distance Covered</p>
              <p className="text-xl font-bold text-text">{totalKm} km</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Trip Section */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-hairline bg-surface-raised px-5 py-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Active Assignment</CardTitle>
            {activeTrip && <Badge variant="amber">On Trip</Badge>}
          </div>
        </CardHeader>
        <CardContent className="p-5">
          {activeTrip ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-text-muted">Vehicle</p>
                  <p className="text-sm font-medium text-text">{activeTrip.vehicle?.name} ({activeTrip.vehicle?.regNo})</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted">Cargo Weight</p>
                  <p className="text-sm font-medium text-text">{activeTrip.cargoWeight} kg</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted">Route Distance</p>
                  <p className="text-sm font-medium text-text">{activeTrip.distance} km</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted">License Expiry</p>
                  <p className="text-sm font-medium text-text">{driverProfile?.licenseExpiry}</p>
                </div>
              </div>

              {/* Progress bar with animating truck */}
              <div className="rounded-lg bg-surface-raised p-4">
                <RouteProgress 
                  source={activeTrip.source} 
                  destination={activeTrip.destination} 
                  status={activeTrip.status} 
                />
              </div>

              {/* Complete Trip Action */}
              <div className="pt-2">
                {!completing ? (
                  <Button onClick={() => setCompleting(true)}>
                    <CheckCheck className="mr-2 h-4 w-4" /> Complete Trip
                  </Button>
                ) : (
                  <div className="rounded-lg border border-hairline bg-surface-raised p-4">
                    <h3 className="mb-3 text-sm font-semibold text-text">Finalize Trip Operations</h3>
                    <CompleteTripForm 
                      onSubmit={handleComplete} 
                      onCancel={() => setCompleting(false)} 
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center">
              <MapPin className="mx-auto h-12 w-12 text-text-muted opacity-40" />
              <h3 className="mt-4 text-sm font-semibold text-text">No Active Trips</h3>
              <p className="mt-1 text-xs text-text-muted">You are currently off-duty. Rest up and wait for the Fleet Manager's dispatch.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function CompleteTripForm({ onSubmit, onCancel }) {
  const [odo, setOdo] = useState("");
  const [fuel, setFuel] = useState("");
  
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(odo, fuel); }}
      className="flex flex-wrap items-end gap-4"
    >
      <div className="space-y-1.5">
        <Label className="text-xs text-text-muted">Final Odometer Reading (km)</Label>
        <Input required type="number" placeholder="e.g. 45500" value={odo} onChange={(e) => setOdo(e.target.value)} className="w-48 bg-surface" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs text-text-muted">Fuel Consumed (Liters)</Label>
        <Input required type="number" placeholder="e.g. 45" value={fuel} onChange={(e) => setFuel(e.target.value)} className="w-40 bg-surface" />
      </div>
      <div className="flex gap-2">
        <Button type="submit">Confirm Arrival</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
