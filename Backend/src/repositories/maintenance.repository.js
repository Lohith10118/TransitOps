const BaseRepository = require('./base.repository');

class MaintenanceRepository extends BaseRepository {
  /**
   * Create an open maintenance log
   */
  async create({ vehicle_id, type, notes }) {
    const sql = `
      INSERT INTO maintenance_logs (vehicle_id, type, notes, status)
      VALUES ($1, $2, $3, 'Open')
      RETURNING id, vehicle_id, type, notes, status, cost, started_at;
    `;
    const result = await this.db.query(sql, [vehicle_id, type, notes]);
    return result.rows[0];
  }

  /**
   * Find a log by ID with vehicle details
   */
  async findById(id) {
    const sql = `
      SELECT 
        m.id, m.vehicle_id, m.type, m.notes, m.status, m.cost, m.started_at, m.completed_at,
        v.model AS vehicle_model, v.registration_number AS vehicle_reg_no
      FROM maintenance_logs m
      JOIN vehicles v ON m.vehicle_id = v.id
      WHERE m.id = $1;
    `;
    const result = await this.db.query(sql, [id]);
    return result.rows[0] || null;
  }

  /**
   * Check if a vehicle has any currently open maintenance log
   */
  async findActiveByVehicleId(vehicleId) {
    const sql = `
      SELECT id, vehicle_id, type, notes, status, cost, started_at
      FROM maintenance_logs
      WHERE vehicle_id = $1 AND status = 'Open';
    `;
    const result = await this.db.query(sql, [vehicleId]);
    return result.rows[0] || null;
  }

  /**
   * Update maintenance details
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
      RETURNING id, vehicle_id, type, notes, status, cost, started_at, completed_at;
    `;

    const result = await this.db.query(sql, [id, ...values]);
    return result.rows[0];
  }

  /**
   * Get maintenance logs with optional status and vehicle filters, joining vehicle name and plate
   */
  async findAll(filters = {}) {
    let sql = `
      SELECT 
        m.id, m.vehicle_id, m.type, m.notes, m.status, m.cost, m.started_at, m.completed_at,
        v.model AS vehicle_model, v.registration_number AS vehicle_reg_no
      FROM maintenance_logs m
      JOIN vehicles v ON m.vehicle_id = v.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.vehicle_id) {
      params.push(filters.vehicle_id);
      sql += ` AND m.vehicle_id = $${params.length}`;
    }

    if (filters.status) {
      params.push(filters.status);
      sql += ` AND m.status = $${params.length}`;
    }

    sql += ' ORDER BY m.started_at DESC;';
    const result = await this.db.query(sql, params);
    return result.rows;
  }
}

module.exports = MaintenanceRepository;
