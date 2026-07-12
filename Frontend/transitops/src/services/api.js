// ---------------------------------------------------------------------------
// Mock API layer. Every function below returns a Promise, exactly like a real
// fetch() call would. To connect to your teammates' real backend later,
// replace the body of each function with `return fetch(...).then(r => r.json())`
// and keep the function signature identical — nothing in the UI needs to change.
// ---------------------------------------------------------------------------
import {
  USERS, VEHICLES, DRIVERS, TRIPS, MAINTENANCE, FUEL_LOGS, EXPENSES,
} from "@/data/mockData";

const delay = (ms = 350) => new Promise((res) => setTimeout(res, ms));
const uid = (prefix) => `${prefix}${Math.random().toString(36).slice(2, 8)}`;

class ApiError extends Error {}

// ---------------- Auth ----------------
export async function login(email, password) {
  await delay(500);
  const user = USERS.find((u) => u.email === email && u.password === password);
  if (!user) throw new ApiError("Invalid email or password.");
  const { password: _pw, ...safeUser } = user;
  return safeUser;
}

// ---------------- Vehicles ----------------
export async function getVehicles() {
  await delay();
  return [...VEHICLES];
}

export async function createVehicle(payload) {
  await delay();
  if (VEHICLES.some((v) => v.regNo === payload.regNo)) {
    throw new ApiError("Registration number must be unique.");
  }
  const vehicle = { id: uid("v"), status: "Available", odometer: 0, ...payload };
  VEHICLES.push(vehicle);
  return vehicle;
}

export async function updateVehicle(id, patch) {
  await delay();
  const idx = VEHICLES.findIndex((v) => v.id === id);
  if (idx === -1) throw new ApiError("Vehicle not found.");
  VEHICLES[idx] = { ...VEHICLES[idx], ...patch };
  return VEHICLES[idx];
}

// Vehicles eligible for dispatch selection
export async function getDispatchableVehicles() {
  await delay();
  return VEHICLES.filter((v) => v.status === "Available");
}

// ---------------- Drivers ----------------
export async function getDrivers() {
  await delay();
  return [...DRIVERS];
}

export async function createDriver(payload) {
  await delay();
  const driver = { id: uid("d"), status: "Available", safetyScore: 100, ...payload };
  DRIVERS.push(driver);
  return driver;
}

export async function updateDriver(id, patch) {
  await delay();
  const idx = DRIVERS.findIndex((d) => d.id === id);
  if (idx === -1) throw new ApiError("Driver not found.");
  DRIVERS[idx] = { ...DRIVERS[idx], ...patch };
  return DRIVERS[idx];
}

function isLicenseExpired(driver) {
  return new Date(driver.licenseExpiry) < new Date();
}

export async function getAssignableDrivers() {
  await delay();
  return DRIVERS.filter((d) => d.status === "Available" && d.status !== "Suspended" && !isLicenseExpired(d));
}

// ---------------- Trips ----------------
export async function getTrips() {
  await delay();
  return [...TRIPS].map(hydrateTrip);
}

function hydrateTrip(t) {
  return {
    ...t,
    vehicle: VEHICLES.find((v) => v.id === t.vehicleId),
    driver: DRIVERS.find((d) => d.id === t.driverId),
  };
}

export async function createTrip({ source, destination, vehicleId, driverId, cargoWeight, distance }) {
  await delay();
  const vehicle = VEHICLES.find((v) => v.id === vehicleId);
  const driver = DRIVERS.find((d) => d.id === driverId);
  if (!vehicle || vehicle.status !== "Available") throw new ApiError("Vehicle is not available.");
  if (!driver || driver.status !== "Available") throw new ApiError("Driver is not available.");
  if (driver.status === "Suspended" || isLicenseExpired(driver)) {
    throw new ApiError("Driver license is expired or suspended.");
  }
  if (cargoWeight > vehicle.maxLoad) {
    throw new ApiError(`Cargo weight (${cargoWeight}kg) exceeds max load capacity (${vehicle.maxLoad}kg).`);
  }
  const trip = {
    id: uid("t"), source, destination, vehicleId, driverId, cargoWeight, distance,
    status: "Draft", createdAt: new Date().toISOString(),
  };
  TRIPS.push(trip);
  return hydrateTrip(trip);
}

export async function dispatchTrip(tripId) {
  await delay();
  const trip = TRIPS.find((t) => t.id === tripId);
  if (!trip) throw new ApiError("Trip not found.");
  trip.status = "Dispatched";
  await updateVehicle(trip.vehicleId, { status: "On Trip" });
  await updateDriver(trip.driverId, { status: "On Trip" });
  return hydrateTrip(trip);
}

export async function completeTrip(tripId, { finalOdometer, fuelConsumed }) {
  await delay();
  const trip = TRIPS.find((t) => t.id === tripId);
  if (!trip) throw new ApiError("Trip not found.");
  trip.status = "Completed";
  trip.finalOdometer = finalOdometer;
  trip.fuelConsumed = fuelConsumed;
  await updateVehicle(trip.vehicleId, { status: "Available", odometer: finalOdometer });
  await updateDriver(trip.driverId, { status: "Available" });
  if (fuelConsumed) {
    FUEL_LOGS.push({ id: uid("f"), vehicleId: trip.vehicleId, liters: fuelConsumed, cost: fuelConsumed * 120, date: new Date().toISOString().slice(0, 10) });
  }
  return hydrateTrip(trip);
}

export async function cancelTrip(tripId) {
  await delay();
  const trip = TRIPS.find((t) => t.id === tripId);
  if (!trip) throw new ApiError("Trip not found.");
  const wasDispatched = trip.status === "Dispatched";
  trip.status = "Cancelled";
  if (wasDispatched) {
    await updateVehicle(trip.vehicleId, { status: "Available" });
    await updateDriver(trip.driverId, { status: "Available" });
  }
  return hydrateTrip(trip);
}

// ---------------- Maintenance ----------------
export async function getMaintenance() {
  await delay();
  return [...MAINTENANCE].map((m) => ({ ...m, vehicle: VEHICLES.find((v) => v.id === m.vehicleId) }));
}

export async function createMaintenance({ vehicleId, type, cost, date, notes }) {
  await delay();
  const record = { id: uid("m"), vehicleId, type, cost, date, notes, status: "Open" };
  MAINTENANCE.push(record);
  await updateVehicle(vehicleId, { status: "In Shop" });
  return record;
}

export async function closeMaintenance(id) {
  await delay();
  const record = MAINTENANCE.find((m) => m.id === id);
  if (!record) throw new ApiError("Maintenance record not found.");
  record.status = "Closed";
  const vehicle = VEHICLES.find((v) => v.id === record.vehicleId);
  if (vehicle && vehicle.status !== "Retired") {
    await updateVehicle(vehicle.id, { status: "Available" });
  }
  return record;
}

// ---------------- Fuel & Expenses ----------------
export async function getFuelLogs() {
  await delay();
  return [...FUEL_LOGS];
}

export async function addFuelLog({ vehicleId, liters, cost, date }) {
  await delay();
  const log = { id: uid("f"), vehicleId, liters, cost, date };
  FUEL_LOGS.push(log);
  return log;
}

export async function getExpenses() {
  await delay();
  return [...EXPENSES];
}

export async function addExpense({ vehicleId, type, amount, date }) {
  await delay();
  const expense = { id: uid("e"), vehicleId, type, amount, date };
  EXPENSES.push(expense);
  return expense;
}

// ---------------- Reports / Dashboard aggregates ----------------
export async function getOperationalCost(vehicleId) {
  await delay(150);
  const fuel = FUEL_LOGS.filter((f) => f.vehicleId === vehicleId).reduce((s, f) => s + f.cost, 0);
  const maint = MAINTENANCE.filter((m) => m.vehicleId === vehicleId).reduce((s, m) => s + m.cost, 0);
  return { fuel, maintenance: maint, total: fuel + maint };
}

export async function getDashboardStats() {
  await delay(150);
  const activeVehicles = VEHICLES.filter((v) => v.status !== "Retired").length;
  const availableVehicles = VEHICLES.filter((v) => v.status === "Available").length;
  const inMaintenance = VEHICLES.filter((v) => v.status === "In Shop").length;
  const onTrip = VEHICLES.filter((v) => v.status === "On Trip").length;
  const activeTrips = TRIPS.filter((t) => t.status === "Dispatched").length;
  const pendingTrips = TRIPS.filter((t) => t.status === "Draft").length;
  const driversOnDuty = DRIVERS.filter((d) => d.status === "On Trip" || d.status === "Available").length;
  const utilization = activeVehicles ? Math.round((onTrip / activeVehicles) * 100) : 0;
  return {
    activeVehicles, availableVehicles, inMaintenance, onTrip,
    activeTrips, pendingTrips, driversOnDuty, utilization,
    fleetHealth: [
      { label: "Available", value: availableVehicles, pct: Math.round((availableVehicles / VEHICLES.length) * 100), color: "var(--color-teal)" },
      { label: "On Trip", value: onTrip, pct: Math.round((onTrip / VEHICLES.length) * 100), color: "var(--color-amber)" },
      { label: "Maintenance", value: inMaintenance, pct: Math.round((inMaintenance / VEHICLES.length) * 100), color: "var(--color-danger)" },
    ],
  };
}
