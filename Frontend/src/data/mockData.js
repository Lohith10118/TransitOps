// Seed data — swap this file out (or point services/api.js at a real backend)
// once your team's API is ready. Shapes here mirror the "Expected Database
// Entities" section of the spec: Vehicles, Drivers, Trips, Maintenance Logs,
// Fuel Logs, Expenses, Users.

export const USERS = [
  { id: "u1", name: "Priya Rao", email: "fleet@transitops.io", password: "demo1234", role: "Fleet Manager" },
  { id: "u2", name: "Arjun Mehta", email: "driver@transitops.io", password: "demo1234", role: "Driver" },
  { id: "u3", name: "Sana Iqbal", email: "safety@transitops.io", password: "demo1234", role: "Safety Officer" },
  { id: "u4", name: "Karan Shah", email: "finance@transitops.io", password: "demo1234", role: "Financial Analyst" },
];

export let VEHICLES = [
  { id: "v1", regNo: "TS-09-AB-1204", name: "Van-05", type: "Van", maxLoad: 500, odometer: 45210, cost: 1200000, status: "Available", region: "Hyderabad" },
  { id: "v2", regNo: "TS-07-CD-8831", name: "Truck-11", type: "Truck", maxLoad: 3200, odometer: 98120, cost: 3400000, status: "On Trip", region: "Vijayawada" },
  { id: "v3", regNo: "TS-05-EF-2210", name: "Bus-02", type: "Bus", maxLoad: 0, odometer: 132400, cost: 5200000, status: "In Shop", region: "Hyderabad" },
  { id: "v4", regNo: "TS-08-GH-6612", name: "Van-08", type: "Van", maxLoad: 600, odometer: 21120, cost: 1300000, status: "Available", region: "Warangal" },
  { id: "v5", regNo: "TS-03-IJ-9910", name: "Truck-04", type: "Truck", maxLoad: 4000, odometer: 210330, cost: 3900000, status: "Retired", region: "Vijayawada" },
  { id: "v6", regNo: "TS-11-KL-4471", name: "Truck-19", type: "Truck", maxLoad: 3500, odometer: 15020, cost: 3600000, status: "Available", region: "Hyderabad" },
];

export let DRIVERS = [
  { id: "d1", name: "Alex D'Souza", licenseNo: "TS20231144", licenseCategory: "HMV", licenseExpiry: "2027-03-14", contact: "+91 98450 11234", safetyScore: 92, status: "Available" },
  { id: "d2", name: "Arjun Mehta", licenseNo: "TS20191029", licenseCategory: "LMV", licenseExpiry: "2026-01-05", contact: "+91 90001 22345", safetyScore: 88, status: "On Trip" },
  { id: "d3", name: "Ravi Kumar", licenseNo: "TS20180073", licenseCategory: "HMV", licenseExpiry: "2025-11-20", contact: "+91 99887 65544", safetyScore: 64, status: "Suspended" },
  { id: "d4", name: "Fatima Sheikh", licenseNo: "TS20220567", licenseCategory: "HMV", licenseExpiry: "2028-06-30", contact: "+91 93456 78123", safetyScore: 95, status: "Available" },
  { id: "d5", name: "John Mathew", licenseNo: "TS20210981", licenseCategory: "LMV", licenseExpiry: "2026-08-19", contact: "+91 91234 56780", safetyScore: 78, status: "Off Duty" },
];

export let TRIPS = [
  { id: "t1", source: "Hyderabad", destination: "Vijayawada", vehicleId: "v2", driverId: "d2", cargoWeight: 2800, distance: 275, status: "Dispatched", createdAt: "2026-07-10T08:00:00Z" },
  { id: "t2", source: "Hyderabad", destination: "Warangal", vehicleId: "v6", driverId: "d1", cargoWeight: 1400, distance: 145, status: "Draft", createdAt: "2026-07-11T09:30:00Z" },
  { id: "t3", source: "Vijayawada", destination: "Hyderabad", vehicleId: "v1", driverId: "d4", cargoWeight: 420, distance: 275, status: "Completed", createdAt: "2026-07-08T06:00:00Z", finalOdometer: 45210, fuelConsumed: 38 },
  { id: "t4", source: "Hyderabad", destination: "Nizamabad", vehicleId: "v4", driverId: "d5", cargoWeight: 300, distance: 175, status: "Cancelled", createdAt: "2026-07-05T07:00:00Z" },
];

export let MAINTENANCE = [
  { id: "m1", vehicleId: "v3", type: "Engine Overhaul", cost: 42000, date: "2026-07-09", status: "Open", notes: "Coolant leak reported" },
  { id: "m2", vehicleId: "v1", type: "Oil Change", cost: 3200, date: "2026-06-28", status: "Closed", notes: "Routine service" },
];

export let FUEL_LOGS = [
  { id: "f1", vehicleId: "v2", liters: 180, cost: 21600, date: "2026-07-10" },
  { id: "f2", vehicleId: "v1", liters: 38, cost: 4560, date: "2026-07-08" },
  { id: "f3", vehicleId: "v6", liters: 95, cost: 11400, date: "2026-07-06" },
];

export let EXPENSES = [
  { id: "e1", vehicleId: "v2", type: "Toll", amount: 1200, date: "2026-07-10" },
  { id: "e2", vehicleId: "v1", type: "Toll", amount: 350, date: "2026-07-08" },
  { id: "e3", vehicleId: "v6", type: "Parking", amount: 200, date: "2026-07-06" },
];

export const VEHICLE_STATUSES = ["Available", "On Trip", "In Shop", "Retired"];
export const DRIVER_STATUSES = ["Available", "On Trip", "Off Duty", "Suspended"];
export const TRIP_STATUSES = ["Draft", "Dispatched", "Completed", "Cancelled"];
