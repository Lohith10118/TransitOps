// ---------------------------------------------------------------------------
// REST API layer. Every function below connects to the mock backend.
// ---------------------------------------------------------------------------

class ApiError extends Error {}

async function request(url, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  const response = await fetch(url, { ...options, headers });
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(data.error || "An API error occurred.");
  }
  return data;
}

// ---------------- Auth ----------------
export async function login(email, password) {
  return request("/api/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

// ---------------- Vehicles ----------------
export async function getVehicles() {
  return request("/api/vehicles");
}

export async function createVehicle(payload) {
  return request("/api/vehicles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateVehicle(id, patch) {
  return request(`/api/vehicles/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function getDispatchableVehicles() {
  const [vehicles, trips] = await Promise.all([getVehicles(), getTrips()]);
  const activeVehicleIds = trips.filter((t) => t.status === "Draft" || t.status === "Dispatched").map((t) => t.vehicleId);
  return vehicles.filter((v) => v.status === "Available" && !activeVehicleIds.includes(v.id));
}

// ---------------- Drivers ----------------
export async function getDrivers() {
  return request("/api/drivers");
}

export async function createDriver(payload) {
  return request("/api/drivers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateDriver(id, patch) {
  return request(`/api/drivers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

function isLicenseExpired(driver) {
  return new Date(driver.licenseExpiry) < new Date();
}

export async function getAssignableDrivers() {
  const [drivers, trips] = await Promise.all([getDrivers(), getTrips()]);
  const activeDriverIds = trips.filter((t) => t.status === "Draft" || t.status === "Dispatched").map((t) => t.driverId);
  return drivers.filter((d) => d.status === "Available" && d.status !== "Suspended" && !isLicenseExpired(d) && !activeDriverIds.includes(d.id));
}

// ---------------- Trips ----------------
export async function getTrips() {
  return request("/api/trips");
}

export async function createTrip(payload) {
  return request("/api/trips", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function dispatchTrip(tripId) {
  return request(`/api/trips/${tripId}/dispatch`, {
    method: "POST",
  });
}

export async function completeTrip(tripId, payload) {
  return request(`/api/trips/${tripId}/complete`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function cancelTrip(tripId) {
  return request(`/api/trips/${tripId}/cancel`, {
    method: "POST",
  });
}

// ---------------- Maintenance ----------------
export async function getMaintenance() {
  return request("/api/maintenance");
}

export async function createMaintenance(payload) {
  return request("/api/maintenance", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function closeMaintenance(id) {
  return request(`/api/maintenance/${id}/close`, {
    method: "POST",
  });
}

// ---------------- Fuel & Expenses ----------------
export async function getFuelLogs() {
  return request("/api/fuel-logs");
}

export async function addFuelLog(payload) {
  return request("/api/fuel-logs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getExpenses() {
  return request("/api/expenses");
}

export async function addExpense(payload) {
  return request("/api/expenses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ---------------- Reports / Dashboard aggregates ----------------
export async function getOperationalCost(vehicleId) {
  const [fuelLogs, maintenance] = await Promise.all([getFuelLogs(), getMaintenance()]);
  const fuel = fuelLogs.filter((f) => f.vehicleId === vehicleId).reduce((s, f) => s + f.cost, 0);
  const maint = maintenance.filter((m) => m.vehicleId === vehicleId).reduce((s, m) => s + m.cost, 0);
  return { fuel, maintenance: maint, total: fuel + maint };
}

export async function getDashboardStats() {
  return request("/api/dashboard-stats");
}

// ---------------- Fuel Prices ----------------
export async function getFuelPrices() {
  return request("/api/fuel-prices");
}

export async function updateFuelPrices(payload) {
  return request("/api/fuel-prices", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
