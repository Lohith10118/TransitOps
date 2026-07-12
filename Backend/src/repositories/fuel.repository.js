const BaseRepository = require('./base.repository');

class FuelRepository extends BaseRepository {
  /**
   * Insert a new fuel log
   * @param {object} data
   * @returns {Promise<object>} Fuel log row
   */
  async create({ vehicle_id, driver_id, trip_id, fuel_quantity_liters, cost, fuel_date, odometer_reading }) {
    const sql = `
      INSERT INTO fuel_logs (vehicle_id, driver_id, trip_id, fuel_quantity_liters, cost, fuel_date, odometer_reading)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, vehicle_id, driver_id, trip_id, fuel_quantity_liters, cost, fuel_date, odometer_reading, created_at;
    `;
    const result = await this.db.query(sql, [
      vehicle_id,
      driver_id || null,
      trip_id || null,
      fuel_quantity_liters,
      cost,
      fuel_date || new Date(),
      odometer_reading,
    ]);
    return result.rows[0];
  }

  /**
   * Find fuel logs with optional filter parameters
   * @param {object} filters 
   * @returns {Promise<Array>} List of fuel logs
   */
  async findAll(filters = {}) {
    let sql = `
      SELECT id, vehicle_id, driver_id, trip_id, fuel_quantity_liters, cost, fuel_date, odometer_reading, created_at
      FROM fuel_logs
      WHERE 1=1
    `;
    const params = [];

    if (filters.vehicle_id) {
      params.push(filters.vehicle_id);
      sql += ` AND vehicle_id = $${params.length}`;
    }

    if (filters.trip_id) {
      params.push(filters.trip_id);
      sql += ` AND trip_id = $${params.length}`;
    }

    sql += ' ORDER BY fuel_date DESC, created_at DESC;';
    const result = await this.db.query(sql, params);
    return result.rows;
  }
}

module.exports = FuelRepository;
