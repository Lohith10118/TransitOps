const BaseRepository = require('./base.repository');

class DriverRepository extends BaseRepository {
  /**
   * Fetch all active drivers (non-deleted)
   * @param {object} [filters] Optional filters like status
   * @returns {Promise<Array>} List of drivers
   */
  async findAll(filters = {}) {
    let sql = `
      SELECT id, user_id, full_name, license_number, license_expiry, safety_score, status, created_at, updated_at
      FROM drivers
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
   * Fetch a single driver by ID
   * @param {string} id 
   * @returns {Promise<object|null>} Driver details
   */
  async findById(id) {
    const sql = `
      SELECT id, user_id, full_name, license_number, license_expiry, safety_score, status, is_deleted
      FROM drivers
      WHERE id = $1 AND is_deleted = FALSE;
    `;
    const result = await this.db.query(sql, [id]);
    return result.rows[0] || null;
  }

  /**
   * Find driver by license plate number (helps prevent duplicate registrations)
   * @param {string} licenseNum 
   * @returns {Promise<object|null>} Driver details
   */
  async findByLicenseNumber(licenseNum) {
    const sql = `
      SELECT id, user_id, full_name, license_number, license_expiry, safety_score, status, is_deleted
      FROM drivers
      WHERE license_number = $1 AND is_deleted = FALSE;
    `;
    const result = await this.db.query(sql, [licenseNum]);
    return result.rows[0] || null;
  }

  /**
   * Find driver linked to a specific user login ID (ensures 1:1 user-driver relationship)
   * @param {string} userId 
   * @returns {Promise<object|null>} Driver details
   */
  async findByUserId(userId) {
    const sql = `
      SELECT id, user_id, full_name, license_number, license_expiry, safety_score, status, is_deleted
      FROM drivers
      WHERE user_id = $1 AND is_deleted = FALSE;
    `;
    const result = await this.db.query(sql, [userId]);
    return result.rows[0] || null;
  }

  /**
   * Create a new driver record
   * @param {object} data
   * @returns {Promise<object>} Created driver row
   */
  async create({ user_id, full_name, license_number, license_expiry, safety_score }) {
    const sql = `
      INSERT INTO drivers (user_id, full_name, license_number, license_expiry, safety_score, status)
      VALUES ($1, $2, $3, $4, $5, 'Available')
      RETURNING id, user_id, full_name, license_number, license_expiry, safety_score, status, created_at;
    `;
    const result = await this.db.query(sql, [
      user_id || null,
      full_name,
      license_number,
      license_expiry,
      safety_score,
    ]);
    return result.rows[0];
  }

  /**
   * Update fields of a driver record dynamically
   * @param {string} id 
   * @param {object} updates Key-value updates
   * @returns {Promise<object>} Updated driver row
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
      UPDATE drivers
      SET ${fields.join(', ')}
      WHERE id = $1 AND is_deleted = FALSE
      RETURNING id, user_id, full_name, license_number, license_expiry, safety_score, status, updated_at;
    `;

    const result = await this.db.query(sql, [id, ...values]);
    return result.rows[0];
  }

  /**
   * Soft-delete a driver from the system
   * @param {string} id 
   * @returns {Promise<boolean>} Success status
   */
  async softDelete(id) {
    const sql = `
      UPDATE drivers
      SET is_deleted = TRUE, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND is_deleted = FALSE;
    `;
    const result = await this.db.query(sql, [id]);
    return result.rowCount > 0;
  }

  /**
   * Retrieve all drivers currently in 'Available' status with non-expired license for trip scheduling
   * @returns {Promise<Array>} Available drivers
   */
  async findAvailableForDispatch() {
    const sql = `
      SELECT id, user_id, full_name, license_number, license_expiry, safety_score, status
      FROM drivers
      WHERE status = 'Available' 
        AND license_expiry >= CURRENT_DATE 
        AND is_deleted = FALSE
      ORDER BY full_name ASC;
    `;
    const result = await this.db.query(sql);
    return result.rows;
  }
}

module.exports = DriverRepository;
