const DashboardRepository = require('../repositories/dashboard.repository');

class DashboardService {
  constructor() {
    this.dashboardRepository = new DashboardRepository();
  }

  /**
   * Fetch current fleet status metrics
   */
  async getDashboardKpis() {
    const rawCounts = await this.dashboardRepository.getKpiCounts();

    const {
      total_vehicles,
      available_vehicles,
      active_vehicles,
      maintenance_vehicles,
      active_trips,
      pending_trips,
      drivers_on_duty,
    } = rawCounts;

    // Calculate dynamic fleet utilization percentage
    const fleetUtilization = total_vehicles > 0 
      ? Math.round((active_vehicles / total_vehicles) * 100 * 100) / 100 
      : 0;

    return {
      totalVehicles: total_vehicles,
      availableVehicles: available_vehicles,
      activeVehicles: active_vehicles,
      vehiclesInMaintenance: maintenance_vehicles,
      activeTrips: active_trips,
      pendingTrips: pending_trips,
      driversOnDuty: drivers_on_duty,
      fleetUtilization: fleetUtilization,
    };
  }
}

module.exports = DashboardService;
