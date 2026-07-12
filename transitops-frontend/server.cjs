const http = require("http");

// Initial in-memory database seeded from mockData
const USERS = [
  { id: "u1", name: "Priya Rao", email: "fleet@transitops.io", password: "demo1234", role: "Fleet Manager" },
  { id: "u2", name: "Arjun Mehta", email: "driver@transitops.io", password: "demo1234", role: "Driver" },
  { id: "u3", name: "Sana Iqbal", email: "safety@transitops.io", password: "demo1234", role: "Safety Officer" },
  { id: "u4", name: "Karan Shah", email: "finance@transitops.io", password: "demo1234", role: "Financial Analyst" },
];

let FUEL_PRICES = { petrol: 105.0, diesel: 95.0 };

let VEHICLES = [
  { id: "v1", regNo: "TS-09-AB-1204", name: "Van-05", type: "Van", maxLoad: 500, odometer: 45210, cost: 1200000, status: "Available", region: "Hyderabad", fuelType: "Petrol" },
  { id: "v2", regNo: "TS-07-CD-8831", name: "Truck-11", type: "Truck", maxLoad: 3200, odometer: 98120, cost: 3400000, status: "On Trip", region: "Vijayawada", fuelType: "Diesel" },
  { id: "v3", regNo: "TS-05-EF-2210", name: "Bus-02", type: "Bus", maxLoad: 0, odometer: 132400, cost: 5200000, status: "In Shop", region: "Hyderabad", fuelType: "Diesel" },
  { id: "v4", regNo: "TS-08-GH-6612", name: "Van-08", type: "Van", maxLoad: 600, odometer: 21120, cost: 1300000, status: "Available", region: "Warangal", fuelType: "Petrol" },
  { id: "v5", regNo: "TS-03-IJ-9910", name: "Truck-04", type: "Truck", maxLoad: 4000, odometer: 210330, cost: 3900000, status: "Retired", region: "Vijayawada", fuelType: "Diesel" },
  { id: "v6", regNo: "TS-11-KL-4471", name: "Truck-19", type: "Truck", maxLoad: 3500, odometer: 15020, cost: 3600000, status: "Available", region: "Hyderabad", fuelType: "Diesel" },
];

let DRIVERS = [
  { id: "d1", name: "Alex D'Souza", licenseNo: "TS20231144", licenseCategory: "HMV", licenseExpiry: "2027-03-14", contact: "+91 98450 11234", safetyScore: 92, status: "Available" },
  { id: "d2", name: "Arjun Mehta", licenseNo: "TS20191029", licenseCategory: "LMV", licenseExpiry: "2026-01-05", contact: "+91 90001 22345", safetyScore: 88, status: "On Trip" },
  { id: "d3", name: "Ravi Kumar", licenseNo: "TS20180073", licenseCategory: "HMV", licenseExpiry: "2025-11-20", contact: "+91 99887 65544", safetyScore: 64, status: "Suspended" },
  { id: "d4", name: "Fatima Sheikh", licenseNo: "TS20220567", licenseCategory: "HMV", licenseExpiry: "2028-06-30", contact: "+91 93456 78123", safetyScore: 95, status: "Available" },
  { id: "d5", name: "John Mathew", licenseNo: "TS20210981", licenseCategory: "LMV", licenseExpiry: "2026-08-19", contact: "+91 91234 56780", safetyScore: 78, status: "Off Duty" },
];

let TRIPS = [
  { id: "t1", source: "Hyderabad", destination: "Vijayawada", vehicleId: "v2", driverId: "d2", cargoWeight: 2800, distance: 275, status: "Dispatched", createdAt: "2026-07-10T08:00:00Z" },
  { id: "t2", source: "Hyderabad", destination: "Warangal", vehicleId: "v6", driverId: "d1", cargoWeight: 1400, distance: 145, status: "Draft", createdAt: "2026-07-11T09:30:00Z" },
  { id: "t3", source: "Vijayawada", destination: "Hyderabad", vehicleId: "v1", driverId: "d4", cargoWeight: 420, distance: 275, status: "Completed", createdAt: "2026-07-08T06:00:00Z", finalOdometer: 45210, fuelConsumed: 38 },
  { id: "t4", source: "Hyderabad", destination: "Nizamabad", vehicleId: "v4", driverId: "d5", cargoWeight: 300, distance: 175, status: "Cancelled", createdAt: "2026-07-05T07:00:00Z" },
];

let MAINTENANCE = [
  { id: "m1", vehicleId: "v3", type: "Engine Overhaul", cost: 42000, date: "2026-07-09", status: "Open", notes: "Coolant leak reported" },
  { id: "m2", vehicleId: "v1", type: "Oil Change", cost: 3200, date: "2026-06-28", status: "Closed", notes: "Routine service" },
];

let FUEL_LOGS = [
  { id: "f1", vehicleId: "v2", liters: 180, cost: 21600, date: "2026-07-10" },
  { id: "f2", vehicleId: "v1", liters: 38, cost: 4560, date: "2026-07-08" },
  { id: "f3", vehicleId: "v6", liters: 95, cost: 11400, date: "2026-07-06" },
];

let EXPENSES = [
  { id: "e1", vehicleId: "v2", type: "Toll", amount: 1200, date: "2026-07-10" },
  { id: "e2", vehicleId: "v1", type: "Toll", amount: 350, date: "2026-07-08" },
  { id: "e3", vehicleId: "v6", type: "Parking", amount: 200, date: "2026-07-06" },
];

// Helper to generate IDs
const uid = (prefix) => `${prefix}${Math.random().toString(36).slice(2, 8)}`;

// Helper to read request body
function getBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => { body += chunk.toString(); });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
  });
}

// Helper to send JSON responses
function sendJSON(res, data, status = 200) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(data));
}

// Hydrate trip with details
function hydrateTrip(t) {
  return {
    ...t,
    vehicle: VEHICLES.find((v) => v.id === t.vehicleId),
    driver: DRIVERS.find((d) => d.id === t.driverId),
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;
  const method = req.method;

  // Handle CORS OPTIONS request
  if (method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  try {
    // ---------------- Auth ----------------
    if (path === "/api/login" && method === "POST") {
      const { email, password } = await getBody(req);
      const user = USERS.find((u) => u.email === email && u.password === password);
      if (!user) {
        return sendJSON(res, { error: "Invalid email or password." }, 401);
      }
      const { password: _pw, ...safeUser } = user;
      return sendJSON(res, safeUser);
    }

    // ---------------- Vehicles ----------------
    if (path === "/api/vehicles" && method === "GET") {
      return sendJSON(res, VEHICLES);
    }

    if (path === "/api/vehicles" && method === "POST") {
      const payload = await getBody(req);
      if (VEHICLES.some((v) => v.regNo === payload.regNo)) {
        return sendJSON(res, { error: "Registration number must be unique." }, 400);
      }
      const vehicle = { id: uid("v"), status: "Available", odometer: 0, ...payload };
      VEHICLES.push(vehicle);
      return sendJSON(res, vehicle, 201);
    }

    if (path.startsWith("/api/vehicles/") && method === "PATCH") {
      const id = path.split("/")[3];
      const patch = await getBody(req);
      const idx = VEHICLES.findIndex((v) => v.id === id);
      if (idx === -1) return sendJSON(res, { error: "Vehicle not found." }, 404);
      VEHICLES[idx] = { ...VEHICLES[idx], ...patch };
      return sendJSON(res, VEHICLES[idx]);
    }

    // ---------------- Drivers ----------------
    if (path === "/api/drivers" && method === "GET") {
      return sendJSON(res, DRIVERS);
    }

    if (path === "/api/drivers" && method === "POST") {
      const payload = await getBody(req);
      const driver = { id: uid("d"), status: "Available", safetyScore: 100, ...payload };
      DRIVERS.push(driver);
      return sendJSON(res, driver, 201);
    }

    if (path.startsWith("/api/drivers/") && method === "PATCH") {
      const id = path.split("/")[3];
      const patch = await getBody(req);
      const idx = DRIVERS.findIndex((d) => d.id === id);
      if (idx === -1) return sendJSON(res, { error: "Driver not found." }, 404);
      DRIVERS[idx] = { ...DRIVERS[idx], ...patch };
      return sendJSON(res, DRIVERS[idx]);
    }

    // ---------------- Trips ----------------
    if (path === "/api/trips" && method === "GET") {
      return sendJSON(res, TRIPS.map(hydrateTrip));
    }

    if (path === "/api/trips" && method === "POST") {
      const { source, destination, vehicleId, driverId, cargoWeight, distance } = await getBody(req);
      const vehicle = VEHICLES.find((v) => v.id === vehicleId);
      const driver = DRIVERS.find((d) => d.id === driverId);

      if (!vehicle || vehicle.status !== "Available") return sendJSON(res, { error: "Vehicle is not available." }, 400);
      if (!driver || driver.status !== "Available") return sendJSON(res, { error: "Driver is not available." }, 400);
      if (cargoWeight > vehicle.maxLoad) {
        return sendJSON(res, { error: `Cargo weight (${cargoWeight}kg) exceeds max load capacity (${vehicle.maxLoad}kg).` }, 400);
      }

      const trip = {
        id: uid("t"), source, destination, vehicleId, driverId, cargoWeight, distance,
        status: "Draft", createdAt: new Date().toISOString()
      };
      TRIPS.push(trip);
      return sendJSON(res, hydrateTrip(trip), 201);
    }

    if (path.startsWith("/api/trips/") && path.endsWith("/dispatch") && method === "POST") {
      const tripId = path.split("/")[3];
      const trip = TRIPS.find((t) => t.id === tripId);
      if (!trip) return sendJSON(res, { error: "Trip not found." }, 404);
      
      trip.status = "Dispatched";
      const vIdx = VEHICLES.findIndex(v => v.id === trip.vehicleId);
      if (vIdx !== -1) VEHICLES[vIdx].status = "On Trip";
      const dIdx = DRIVERS.findIndex(d => d.id === trip.driverId);
      if (dIdx !== -1) DRIVERS[dIdx].status = "On Trip";

      return sendJSON(res, hydrateTrip(trip));
    }

    if (path.startsWith("/api/trips/") && path.endsWith("/complete") && method === "POST") {
      const tripId = path.split("/")[3];
      const { finalOdometer, fuelConsumed } = await getBody(req);
      const trip = TRIPS.find((t) => t.id === tripId);
      if (!trip) return sendJSON(res, { error: "Trip not found." }, 404);

      trip.status = "Completed";
      trip.finalOdometer = finalOdometer;
      trip.fuelConsumed = fuelConsumed;

      const vIdx = VEHICLES.findIndex(v => v.id === trip.vehicleId);
      if (vIdx !== -1) {
        VEHICLES[vIdx].status = "Available";
        VEHICLES[vIdx].odometer = finalOdometer;
      }
      const dIdx = DRIVERS.findIndex(d => d.id === trip.driverId);
      if (dIdx !== -1) DRIVERS[dIdx].status = "Available";

      if (fuelConsumed) {
        const vehicle = VEHICLES.find((v) => v.id === trip.vehicleId);
        const fuelType = (vehicle?.fuelType || "Diesel").toLowerCase();
        const price = FUEL_PRICES[fuelType] || 95.0;
        FUEL_LOGS.push({
          id: uid("f"),
          vehicleId: trip.vehicleId,
          liters: fuelConsumed,
          cost: fuelConsumed * price,
          date: new Date().toISOString().slice(0, 10)
        });
      }

      return sendJSON(res, hydrateTrip(trip));
    }

    if (path.startsWith("/api/trips/") && path.endsWith("/cancel") && method === "POST") {
      const tripId = path.split("/")[3];
      const trip = TRIPS.find((t) => t.id === tripId);
      if (!trip) return sendJSON(res, { error: "Trip not found." }, 404);

      const wasDispatched = trip.status === "Dispatched";
      trip.status = "Cancelled";

      if (wasDispatched) {
        const vIdx = VEHICLES.findIndex(v => v.id === trip.vehicleId);
        if (vIdx !== -1) VEHICLES[vIdx].status = "Available";
        const dIdx = DRIVERS.findIndex(d => d.id === trip.driverId);
        if (dIdx !== -1) DRIVERS[dIdx].status = "Available";
      }

      return sendJSON(res, hydrateTrip(trip));
    }

    // ---------------- Maintenance ----------------
    if (path === "/api/maintenance" && method === "GET") {
      const data = MAINTENANCE.map((m) => ({
        ...m,
        vehicle: VEHICLES.find((v) => v.id === m.vehicleId)
      }));
      return sendJSON(res, data);
    }

    if (path === "/api/maintenance" && method === "POST") {
      const { vehicleId, type, cost, date, notes } = await getBody(req);
      const record = { id: uid("m"), vehicleId, type, cost, date, notes, status: "Open" };
      MAINTENANCE.push(record);
      
      const vIdx = VEHICLES.findIndex(v => v.id === vehicleId);
      if (vIdx !== -1) VEHICLES[vIdx].status = "In Shop";

      return sendJSON(res, record, 201);
    }

    if (path.startsWith("/api/maintenance/") && path.endsWith("/close") && method === "POST") {
      const id = path.split("/")[3];
      const record = MAINTENANCE.find((m) => m.id === id);
      if (!record) return sendJSON(res, { error: "Maintenance record not found." }, 404);

      record.status = "Closed";
      const vehicle = VEHICLES.find((v) => v.id === record.vehicleId);
      if (vehicle && vehicle.status !== "Retired") {
        const vIdx = VEHICLES.findIndex(v => v.id === vehicle.id);
        if (vIdx !== -1) VEHICLES[vIdx].status = "Available";
      }

      return sendJSON(res, record);
    }

    // ---------------- Fuel & Expenses ----------------
    if (path === "/api/fuel-logs" && method === "GET") {
      return sendJSON(res, FUEL_LOGS);
    }

    if (path === "/api/fuel-logs" && method === "POST") {
      const { vehicleId, liters, cost, date } = await getBody(req);
      const log = { id: uid("f"), vehicleId, liters, cost, date };
      FUEL_LOGS.push(log);
      return sendJSON(res, log, 201);
    }

    if (path === "/api/expenses" && method === "GET") {
      return sendJSON(res, EXPENSES);
    }

    if (path === "/api/expenses" && method === "POST") {
      const { vehicleId, type, amount, date } = await getBody(req);
      const expense = { id: uid("e"), vehicleId, type, amount, date };
      EXPENSES.push(expense);
      return sendJSON(res, expense, 201);
    }

    // ---------------- Fuel Prices ----------------
    if (path === "/api/fuel-prices" && method === "GET") {
      return sendJSON(res, FUEL_PRICES);
    }

    if (path === "/api/fuel-prices" && method === "POST") {
      const { petrol, diesel } = await getBody(req);
      if (petrol !== undefined) FUEL_PRICES.petrol = Number(petrol);
      if (diesel !== undefined) FUEL_PRICES.diesel = Number(diesel);
      return sendJSON(res, FUEL_PRICES);
    }

    // ---------------- Dashboard stats & Operational cost ----------------
    if (path === "/api/dashboard-stats" && method === "GET") {
      const activeVehicles = VEHICLES.filter((v) => v.status !== "Retired").length;
      const availableVehicles = VEHICLES.filter((v) => v.status === "Available").length;
      const inMaintenance = VEHICLES.filter((v) => v.status === "In Shop").length;
      const onTrip = VEHICLES.filter((v) => v.status === "On Trip").length;
      const activeTrips = TRIPS.filter((t) => t.status === "Dispatched").length;
      const pendingTrips = TRIPS.filter((t) => t.status === "Draft").length;
      const driversOnDuty = DRIVERS.filter((d) => d.status === "On Trip" || d.status === "Available").length;
      const utilization = activeVehicles ? Math.round((onTrip / activeVehicles) * 100) : 0;
      
      const fleetHealth = [
        { label: "Available", value: availableVehicles, pct: Math.round((availableVehicles / VEHICLES.length) * 100), color: "var(--color-teal)" },
        { label: "On Trip", value: onTrip, pct: Math.round((onTrip / VEHICLES.length) * 100), color: "var(--color-amber)" },
        { label: "Maintenance", value: inMaintenance, pct: Math.round((inMaintenance / VEHICLES.length) * 100), color: "var(--color-danger)" },
      ];

      return sendJSON(res, {
        activeVehicles, availableVehicles, inMaintenance, onTrip,
        activeTrips, pendingTrips, driversOnDuty, utilization, fleetHealth
      });
    }

    // 404 for unhandled paths
    return sendJSON(res, { error: "Not Found" }, 404);

  } catch (error) {
    console.error(error);
    return sendJSON(res, { error: "Server Error: " + error.message }, 500);
  }
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`TransitOps Mock API Backend running at http://localhost:${PORT}`);
});
