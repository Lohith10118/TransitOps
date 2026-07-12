// ---------------------------------------------------------------------------
// REST API layer connecting the React frontend to the backend server.
// ---------------------------------------------------------------------------

class ApiError extends Error {}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

function withBaseUrl(path) {
  if (!API_BASE_URL) {
    return path;
  }

  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function request(url, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Dynamically inject the JWT token if available in sessionStorage
  const sessionUserStr = sessionStorage.getItem("transitops.user");
  if (sessionUserStr) {
    try {
      const session = JSON.parse(sessionUserStr);
      if (session && session.token) {
        headers["Authorization"] = `Bearer ${session.token}`;
      }
    } catch (e) {
      console.error("Failed to parse session user for auth header:", e);
    }
  }

  const response = await fetch(withBaseUrl(url), { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(data.error?.message || data.error || "An API error occurred.");
  }

  // Support backend JSON response envelope unpacking
  if (data && data.success && data.data !== undefined) {
    return data.data;
  }
  return data;
}

// ---------------- Auth ----------------
export async function login(email, password) {
  const res = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  const mapRoleToFrontend = (role) => {
    const mapping = {
      'fleet_manager': 'Fleet Manager',
      'driver': 'Driver',
      'safety_officer': 'Safety Officer',
      'financial_analyst': 'Financial Analyst'
    };
    return mapping[role] || role;
  };

  const role = mapRoleToFrontend(res.user.role);
  let name = res.user.username;

  if (res.user.role === 'driver') {
    try {
      // Temporarily store token so that getCurrentDriverProfile request is authorized
      sessionStorage.setItem("transitops.user", JSON.stringify({ token: res.token }));
      const driver = await getCurrentDriverProfile();
      if (driver) {
        name = driver.name;
      }
    } catch (e) {
      console.error("Failed to fetch driver profile during login mapping:", e);
    }
  }

  // Flatten the user details and token into a single object for AuthContext
  return {
    token: res.token,
    ...res.user,
    role,
    name,
  };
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

export async function updateVehicleStatus(id, status) {
  return request(`/api/vehicles/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function getDispatchableVehicles() {
  const [vehicles, trips] = await Promise.all([getVehicles(), getTrips()]);
  const activeVehicleIds = trips
    .filter((t) => t.status === "Draft" || t.status === "Dispatched")
    .map((t) => t.vehicleId);
  return vehicles.filter((v) => v.status === "Available" && !activeVehicleIds.includes(v.id));
}

// ---------------- Drivers ----------------
export async function getDrivers() {
  return request("/api/drivers");
}

export async function getCurrentDriverProfile() {
  return request("/api/drivers/profile");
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

export async function updateDriverStatus(id, status) {
  return request(`/api/drivers/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

function isLicenseExpired(driver) {
  return new Date(driver.licenseExpiry) < new Date();
}

export async function getAssignableDrivers() {
  const [drivers, trips] = await Promise.all([getDrivers(), getTrips()]);
  const activeDriverIds = trips
    .filter((t) => t.status === "Draft" || t.status === "Dispatched")
    .map((t) => t.driverId);
  return drivers.filter(
    (d) =>
      d.status === "Available" &&
      d.status !== "Suspended" &&
      !isLicenseExpired(d) &&
      !activeDriverIds.includes(d.id)
  );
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
  return request("/api/fuel");
}

export async function addFuelLog(payload) {
  return request("/api/fuel", {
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
  return request("/api/dashboard/kpis");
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
