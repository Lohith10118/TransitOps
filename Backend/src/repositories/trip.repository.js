const BaseRepository = require('./base.repository');

class TripRepository extends BaseRepository {
  /**
   * Create a new trip (Draft status)
   */
  async create({ source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, created_by }) {
    const sql = `
      INSERT INTO trips (source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, created_by, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'Draft')
      RETURNING id, source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, status, created_at;
    `;
    const result = await this.db.query(sql, [
      source,
      destination,
      vehicle_id,
      driver_id,
      cargo_weight_kg,
      planned_distance_km,
      created_by,
    ]);
    return result.rows[0];
  }

  /**
   * Find a single trip by ID, joining vehicle model and driver full_name
   */
  async findById(id) {
    const sql = `
      SELECT 
        t.id, t.source, t.destination, t.vehicle_id, t.driver_id, t.cargo_weight_kg, 
        t.planned_distance_km, t.status, t.start_odometer, t.end_odometer,
        t.dispatched_at, t.completed_at, t.cancelled_at, t.created_at, t.updated_at,
        v.model AS vehicle_model, v.odometer_km AS vehicle_odometer,
        d.full_name AS driver_name, d.license_expiry AS driver_license_expiry
      FROM trips t
      JOIN vehicles v ON t.vehicle_id = v.id
      JOIN drivers d ON t.driver_id = d.id
      WHERE t.id = $1;
    `;
    const result = await this.db.query(sql, [id]);
    return result.rows[0] || null;
  }

  /**
   * Retrieve list of all trips
   */
  async findAll(filters = {}) {
    let sql = `
      SELECT 
        t.id, t.source, t.destination, t.vehicle_id, t.driver_id, t.cargo_weight_kg, 
        t.planned_distance_km, t.status, t.start_odometer, t.end_odometer,
        t.dispatched_at, t.completed_at, t.cancelled_at, t.created_at, t.updated_at,
        v.model AS vehicle_model,
        d.full_name AS driver_name
      FROM trips t
      JOIN vehicles v ON t.vehicle_id = v.id
      JOIN drivers d ON t.driver_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.driver_id) {
      params.push(filters.driver_id);
      sql += ` AND t.driver_id = $${params.length}`;
    }

    sql += ' ORDER BY t.created_at DESC;';
    const result = await this.db.query(sql, params);
    return result.rows;
  }

  /**
   * Update fields of a trip (e.g. status changes, start/end odometer, timestamps)
   */
  async update(id, updates) {
    const fields = [];
    const values = [];
    
    updates.updated_at = new Date();

    Object.keys(updates).forEach((key, index) => {
      fields.push(`${key} = $${index + 2}`);
      values.push(updates[key]);
    });

    const sql = `
      UPDATE trips
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING id, source, destination, vehicle_id, driver_id, cargo_weight_kg, planned_distance_km, status, updated_at;
    `;

    const result = await this.db.query(sql, [id, ...values]);
    return result.rows[0];
  }
}

module.exports = TripRepository;
