const BaseRepository = require('./base.repository');

class AnalyticsRepository extends BaseRepository {
  /**
   * Calculate fuel efficiency for each vehicle: total distance (km) divided by total fuel (liters)
   * Joins completed trips mileage with fuel purchase summaries
   */
  async getFuelEfficiencyReport() {
    const sql = `
      WITH trip_agg AS (
        SELECT vehicle_id, COALESCE(SUM(end_odometer - start_odometer), 0) AS total_km
        FROM trips
        WHERE status = 'Completed'
        GROUP BY vehicle_id
      ),
      fuel_agg AS (
        SELECT vehicle_id, COALESCE(SUM(fuel_quantity_liters), 0) AS total_liters
        FROM fuel_logs
        GROUP BY vehicle_id
      )
      SELECT 
        v.id, 
        v.registration_number, 
        v.model,
        COALESCE(t.total_km, 0)::float AS total_distance_km,
        COALESCE(f.total_liters, 0)::float AS total_fuel_liters,
        CASE WHEN COALESCE(f.total_liters, 0) > 0 
             THEN ROUND((COALESCE(t.total_km, 0) / COALESCE(f.total_liters, 0))::numeric, 2)::float
             ELSE 0.00 END AS fuel_efficiency_km_per_liter
      FROM vehicles v
      LEFT JOIN trip_agg t ON v.id = t.vehicle_id
      LEFT JOIN fuel_agg f ON v.id = f.vehicle_id
      WHERE v.is_deleted = FALSE
      ORDER BY fuel_efficiency_km_per_liter DESC;
    `;
    const result = await this.db.query(sql);
    return result.rows;
  }

  /**
   * Retrieve total expenses by vehicle, itemized by category
   */
  async getOperationalCostReport() {
    const sql = `
      SELECT 
        v.id AS vehicle_id, 
        v.registration_number, 
        v.model,
        COALESCE(SUM(CASE WHEN e.type = 'Fuel' THEN e.amount ELSE 0 END), 0)::float AS fuel_costs,
        COALESCE(SUM(CASE WHEN e.type = 'Maintenance' THEN e.amount ELSE 0 END), 0)::float AS maintenance_costs,
        COALESCE(SUM(CASE WHEN e.type = 'Toll' THEN e.amount ELSE 0 END), 0)::float AS toll_costs,
        COALESCE(SUM(CASE WHEN e.type = 'Parking' THEN e.amount ELSE 0 END), 0)::float AS parking_costs,
        COALESCE(SUM(CASE WHEN e.type = 'Other' THEN e.amount ELSE 0 END), 0)::float AS other_costs,
        COALESCE(SUM(e.amount), 0)::float AS total_operational_cost
      FROM vehicles v
      LEFT JOIN expenses e ON v.id = e.vehicle_id
      WHERE v.is_deleted = FALSE
      GROUP BY v.id, v.registration_number, v.model
      ORDER BY total_operational_cost DESC;
    `;
    const result = await this.db.query(sql);
    return result.rows;
  }

  /**
   * Calculate ROI for each vehicle: (Calculated Revenue - (Fuel + Maintenance)) / Acquisition Cost
   * Mock revenue is computed dynamically at $2.50 per completed trip kilometer
   */
  async getVehicleRoiReport() {
    const sql = `
      WITH trip_rev AS (
        SELECT vehicle_id, 
               COALESCE(SUM(planned_distance_km * 2.50), 0) AS calculated_revenue
        FROM trips
        WHERE status = 'Completed'
        GROUP BY vehicle_id
      ),
      cost_agg AS (
        SELECT vehicle_id,
               COALESCE(SUM(CASE WHEN type = 'Fuel' THEN amount ELSE 0 END), 0) AS fuel_cost,
               COALESCE(SUM(CASE WHEN type = 'Maintenance' THEN amount ELSE 0 END), 0) AS maintenance_cost
        FROM expenses
        GROUP BY vehicle_id
      )
      SELECT 
        v.id, 
        v.registration_number, 
        v.model, 
        v.acquisition_cost::float,
        COALESCE(r.calculated_revenue, 0)::float AS revenue,
        COALESCE(c.fuel_cost, 0)::float AS fuel_cost,
        COALESCE(c.maintenance_cost, 0)::float AS maintenance_cost,
        ROUND((COALESCE(r.calculated_revenue, 0) - (COALESCE(c.fuel_cost, 0) + COALESCE(c.maintenance_cost, 0)))::numeric, 2)::float AS net_profit,
        CASE WHEN v.acquisition_cost > 0 
             THEN ROUND(((COALESCE(r.calculated_revenue, 0) - (COALESCE(c.fuel_cost, 0) + COALESCE(c.maintenance_cost, 0))) / v.acquisition_cost * 100)::numeric, 2)::float
             ELSE 0.00 END AS roi_percentage
      FROM vehicles v
      LEFT JOIN trip_rev r ON v.id = r.vehicle_id
      LEFT JOIN cost_agg c ON v.id = c.vehicle_id
      WHERE v.is_deleted = FALSE
      ORDER BY roi_percentage DESC;
    `;
    const result = await this.db.query(sql);
    return result.rows;
  }
}

module.exports = AnalyticsRepository;
