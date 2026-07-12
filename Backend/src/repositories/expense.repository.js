const BaseRepository = require('./base.repository');

class ExpenseRepository extends BaseRepository {
  /**
   * Insert a new expense record
   * @param {object} data
   * @returns {Promise<object>} Expense row
   */
  async create({ vehicle_id, trip_id, maintenance_log_id, type, amount, description, expense_date }) {
    const sql = `
      INSERT INTO expenses (vehicle_id, trip_id, maintenance_log_id, type, amount, description, expense_date)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, vehicle_id, trip_id, maintenance_log_id, type, amount, description, expense_date, created_at;
    `;
    const result = await this.db.query(sql, [
      vehicle_id || null,
      trip_id || null,
      maintenance_log_id || null,
      type,
      amount,
      description || null,
      expense_date || new Date(),
    ]);
    return result.rows[0];
  }

  /**
   * Find expenses with optional filters
   * @param {object} filters 
   * @returns {Promise<Array>} List of expenses
   */
  async findAll(filters = {}) {
    let sql = `
      SELECT id, vehicle_id, trip_id, maintenance_log_id, type, amount, description, expense_date, created_at
      FROM expenses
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

    if (filters.type) {
      params.push(filters.type);
      sql += ` AND type = $${params.length}`;
    }

    sql += ' ORDER BY expense_date DESC, created_at DESC;';
    const result = await this.db.query(sql, params);
    return result.rows;
  }
}

module.exports = ExpenseRepository;
