const BaseRepository = require('./base.repository');

class MaintenanceRepository extends BaseRepository {
  /**
   * Create an active maintenance log
   * @param {object} data 
   * @returns {Promise<object>} Maintenance row
   */
  async create({ vehicle_id, description }) {
    const sql = `
      INSERT INTO maintenance_logs (vehicle_id, description, status)
      VALUES ($1, $2, 'Active')
      RETURNING id, vehicle_id, description, status, cost, started_at;
    `;
    const result = await this.db.query(sql, [vehicle_id, description]);
    return result.rows[0];
  }

  /**
   * Find a log by ID
   * @param {string} id 
   * @returns {Promise<object|null>} Maintenance details
   */
  async findById(id) {
    const sql = `
      SELECT id, vehicle_id, description, status, cost, started_at, completed_at
      FROM maintenance_logs
      WHERE id = $1;
    `;
    const result = await this.db.query(sql, [id]);
    return result.rows[0] || null;
  }

  /**
   * Check if a vehicle has any currently active maintenance log
   * @param {string} vehicleId 
   * @returns {Promise<object|null>} Active maintenance details
   */
  async findActiveByVehicleId(vehicleId) {
    const sql = `
      SELECT id, vehicle_id, description, status, cost, started_at
      FROM maintenance_logs
      WHERE vehicle_id = $1 AND status = 'Active';
    `;
    const result = await this.db.query(sql, [vehicleId]);
    return result.rows[0] || null;
  }

  /**
   * Update maintenance details (e.g. cost, completion status)
   * @param {string} id 
   * @param {object} updates 
   * @returns {Promise<object>} Updated row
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
      UPDATE maintenance_logs
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING id, vehicle_id, description, status, cost, started_at, completed_at;
    `;

    const result = await this.db.query(sql, [id, ...values]);
    return result.rows[0];
  }

  /**
   * Get maintenance logs with optional status and vehicle filters
   * @param {object} filters 
   * @returns {Promise<Array>} List of maintenance records
   */
  async findAll(filters = {}) {
    let sql = `
      SELECT id, vehicle_id, description, status, cost, started_at, completed_at
      FROM maintenance_logs
      WHERE 1=1
    `;
    const params = [];

    if (filters.vehicle_id) {
      params.push(filters.vehicle_id);
      sql += ` AND vehicle_id = $${params.length}`;
    }

    if (filters.status) {
      params.push(filters.status);
      sql += ` AND status = $${params.length}`;
    }

    sql += ' ORDER BY started_at DESC;';
    const result = await this.db.query(sql, params);
    return result.rows;
  }
}

module.exports = MaintenanceRepository;
