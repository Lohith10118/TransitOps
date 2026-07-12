const BaseRepository = require('./base.repository');

class DashboardRepository extends BaseRepository {
  /**
   * Retrieve counts for fleet vehicles, drivers, and trips
   * Uses a single aggregated query to minimize database roundtrips
   * @returns {Promise<object>} KPI data counts
   */
  async getKpiCounts() {
    const sql = `
      SELECT
        (SELECT COUNT(*)::int FROM vehicles WHERE is_deleted = FALSE) AS total_vehicles,
        (SELECT COUNT(*)::int FROM vehicles WHERE status = 'Available' AND is_deleted = FALSE) AS available_vehicles,
        (SELECT COUNT(*)::int FROM vehicles WHERE status = 'On Trip' AND is_deleted = FALSE) AS active_vehicles,
        (SELECT COUNT(*)::int FROM vehicles WHERE status = 'In Shop' AND is_deleted = FALSE) AS maintenance_vehicles,
        (SELECT COUNT(*)::int FROM trips WHERE status = 'Dispatched') AS active_trips,
        (SELECT COUNT(*)::int FROM trips WHERE status = 'Draft') AS pending_trips,
        (SELECT COUNT(*)::int FROM drivers WHERE status IN ('Available', 'On Trip') AND is_deleted = FALSE) AS drivers_on_duty;
    `;
    const result = await this.db.query(sql);
    return result.rows[0];
  }
}

module.exports = DashboardRepository;
