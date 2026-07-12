/**
 * Maps database vehicle row to frontend and test compatible formats
 */
const mapVehicle = (row) => {
  if (!row) return null;
  const maxLoad = Number(row.capacity_kg);
  const odometer = Number(row.odometer_km);
  const cost = Number(row.acquisition_cost);

  return {
    id: row.id,
    regNo: row.registration_number,
    registration_number: row.registration_number,
    name: row.model,
    model: row.model,
    type: row.type,
    fuelType: row.fuel_type,
    fuel_type: row.fuel_type,
    maxLoad,
    capacity_kg: maxLoad,
    odometer,
    odometer_km: odometer,
    cost,
    acquisition_cost: cost,
    region: row.region,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

/**
 * Maps database driver row to frontend and test compatible formats
 */
const mapDriver = (row) => {
  if (!row) return null;
  const safetyScore = Number(row.safety_score);

  return {
    id: row.id,
    user_id: row.user_id,
    name: row.full_name,
    full_name: row.full_name,
    licenseNo: row.license_number,
    license_number: row.license_number,
    licenseCategory: row.license_category,
    license_category: row.license_category,
    licenseExpiry: row.license_expiry,
    license_expiry: row.license_expiry,
    contact: row.contact,
    safetyScore,
    safety_score: safetyScore,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

/**
 * Maps database trip row to frontend and test compatible formats
 */
const mapTrip = (row) => {
  if (!row) return null;
  const cargoWeight = Number(row.cargo_weight_kg);
  const distance = Number(row.planned_distance_km);
  const startOdometer = row.start_odometer ? Number(row.start_odometer) : null;
  const endOdometer = row.end_odometer ? Number(row.end_odometer) : null;

  return {
    id: row.id,
    source: row.source,
    destination: row.destination,
    vehicleId: row.vehicle_id,
    vehicle_id: row.vehicle_id,
    driverId: row.driver_id,
    driver_id: row.driver_id,
    cargoWeight,
    cargo_weight_kg: cargoWeight,
    distance,
    planned_distance_km: distance,
    status: row.status,
    startOdometer,
    start_odometer: startOdometer,
    endOdometer,
    end_odometer: endOdometer,
    dispatchedAt: row.dispatched_at,
    dispatched_at: row.dispatched_at,
    completedAt: row.completed_at,
    completed_at: row.completed_at,
    cancelledAt: row.cancelled_at,
    cancelled_at: row.cancelled_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    // Joined entities if present
    vehicle: row.vehicle_model ? { name: row.vehicle_model, regNo: row.vehicle_reg_no || '' } : undefined,
    driver: row.driver_name ? { name: row.driver_name } : undefined,
  };
};

/**
 * Maps database maintenance log row to frontend and test compatible formats
 */
const mapMaintenance = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    vehicle_id: row.vehicle_id,
    type: row.type,
    description: row.notes || row.type, // support old description assert
    notes: row.notes,
    status: row.status,
    cost: Number(row.cost),
    startedAt: row.started_at,
    started_at: row.started_at,
    completedAt: row.completed_at,
    completed_at: row.completed_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    vehicle: row.vehicle_model ? { name: row.vehicle_model, regNo: row.vehicle_reg_no || '' } : undefined,
  };
};

/**
 * Maps database fuel log row to frontend and test compatible formats
 */
const mapFuelLog = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    vehicle_id: row.vehicle_id,
    driverId: row.driver_id,
    driver_id: row.driver_id,
    tripId: row.trip_id,
    trip_id: row.trip_id,
    liters: Number(row.fuel_quantity_liters),
    fuel_quantity_liters: Number(row.fuel_quantity_liters),
    cost: Number(row.cost),
    date: row.fuel_date,
    fuel_date: row.fuel_date,
    odometerReading: Number(row.odometer_reading),
    odometer_reading: Number(row.odometer_reading),
    created_at: row.created_at,
    createdAt: row.created_at,
  };
};

/**
 * Maps database expense row to frontend and test compatible formats
 */
const mapExpense = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    vehicle_id: row.vehicle_id,
    tripId: row.trip_id,
    trip_id: row.trip_id,
    maintenanceLogId: row.maintenance_log_id,
    maintenance_log_id: row.maintenance_log_id,
    type: row.type,
    amount: Number(row.amount),
    description: row.description,
    date: row.expense_date,
    expense_date: row.expense_date,
    created_at: row.created_at,
    createdAt: row.created_at,
  };
};

module.exports = {
  mapVehicle,
  mapDriver,
  mapTrip,
  mapMaintenance,
  mapFuelLog,
  mapExpense,
};
