const BaseRepository = require('./base.repository');

class VehicleRepository extends BaseRepository {
  /**
   * Fetch all active vehicles (non-deleted)
   * @param {object} [filters] Optional filters like status
   * @returns {Promise<Array>} List of vehicles
   */
  async findAll(filters = {}) {
    let sql = `
      SELECT id, registration_number, model, type, fuel_type, capacity_kg, odometer_km, acquisition_cost, region, status, created_at, updated_at
      FROM vehicles
      WHERE is_deleted = FALSE
    `;
    const params = [];

    if (filters.status) {
      params.push(filters.status);
      sql += ` AND status = $${params.length}`;
    }

    sql += ' ORDER BY created_at DESC;';
    const result = await this.db.query(sql, params);
    return result.rows;
  }

  /**
   * Fetch a single vehicle by ID
   * @param {string} id 
   * @returns {Promise<object|null>} Vehicle details
   */
  async findById(id) {
    const sql = `
      SELECT id, registration_number, model, type, fuel_type, capacity_kg, odometer_km, acquisition_cost, region, status, is_deleted
      FROM vehicles
      WHERE id = $1 AND is_deleted = FALSE;
    `;
    const result = await this.db.query(sql, [id]);
    return result.rows[0] || null;
  }

  /**
   * Find vehicle by registration plate number (helps prevent duplicate registrations)
   * @param {string} regNum 
   * @returns {Promise<object|null>} Vehicle details
   */
  async findByRegistrationNumber(regNum) {
    const sql = `
      SELECT id, registration_number, model, type, fuel_type, capacity_kg, odometer_km, acquisition_cost, region, status, is_deleted
      FROM vehicles
      WHERE registration_number = $1 AND is_deleted = FALSE;
    `;
    const result = await this.db.query(sql, [regNum]);
    return result.rows[0] || null;
  }

  /**
   * Create a new vehicle record
   */
  async create({ registration_number, model, type, fuel_type, capacity_kg, odometer_km, acquisition_cost, region }) {
    const sql = `
      INSERT INTO vehicles (registration_number, model, type, fuel_type, capacity_kg, odometer_km, acquisition_cost, region, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Available')
      RETURNING id, registration_number, model, type, fuel_type, capacity_kg, odometer_km, acquisition_cost, region, status, created_at;
    `;
    const result = await this.db.query(sql, [
      registration_number,
      model,
      type || 'Van',
      fuel_type || 'Diesel',
      capacity_kg,
      odometer_km,
      acquisition_cost,
      region || 'Hyderabad',
    ]);
    return result.rows[0];
  }

  /**
   * Update fields of a vehicle record dynamically
   */
  async update(id, updates) {
    const fields = [];
    const values = [];
    
    // Add updated_at automatically
    updates.updated_at = new Date();

    Object.keys(updates).forEach((key, index) => {
      fields.push(`${key} = $${index + 2}`);
      values.push(updates[key]);
    });

    const sql = `
      UPDATE vehicles
      SET ${fields.join(', ')}
      WHERE id = $1 AND is_deleted = FALSE
      RETURNING id, registration_number, model, type, fuel_type, capacity_kg, odometer_km, acquisition_cost, region, status, updated_at;
    `;

    const result = await this.db.query(sql, [id, ...values]);
    return result.rows[0];
  }

  /**
   * Soft-delete a vehicle from the system
   */
  async softDelete(id) {
    const sql = `
      UPDATE vehicles
      SET is_deleted = TRUE, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND is_deleted = FALSE;
    `;
    const result = await this.db.query(sql, [id]);
    return result.rowCount > 0;
  }

  /**
   * Retrieve all vehicles currently in 'Available' status for trip scheduling
   */
  async findAvailableForDispatch() {
    const sql = `
      SELECT id, registration_number, model, type, fuel_type, capacity_kg, odometer_km, region, status
      FROM vehicles
      WHERE status = 'Available' AND is_deleted = FALSE
      ORDER BY model ASC;
    `;
    const result = await this.db.query(sql);
    return result.rows;
  }
}

module.exports = VehicleRepository;
