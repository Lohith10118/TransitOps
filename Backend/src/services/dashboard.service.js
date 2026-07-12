const DashboardRepository = require('../repositories/dashboard.repository');

class DashboardService {
  constructor() {
    this.dashboardRepository = new DashboardRepository();
  }

  /**
   * Fetch current fleet status metrics matching frontend dashboard properties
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
    const utilization = total_vehicles > 0 
      ? Math.round((active_vehicles / total_vehicles) * 100)
      : 0;

    // Calculate health percentages
    const activePct = total_vehicles > 0 ? Math.round((active_vehicles / total_vehicles) * 100) : 0;
    const availablePct = total_vehicles > 0 ? Math.round((available_vehicles / total_vehicles) * 100) : 0;
    const maintenancePct = total_vehicles > 0 ? Math.round((maintenance_vehicles / total_vehicles) * 100) : 0;

    const fleetHealth = [
      { label: 'Active', pct: activePct, color: 'var(--color-teal)' },
      { label: 'Available', pct: availablePct, color: 'var(--color-teal)' },
      { label: 'In Maintenance', pct: maintenancePct, color: 'var(--color-danger)' },
    ];

    return {
      activeVehicles: active_vehicles,
      availableVehicles: available_vehicles,
      inMaintenance: maintenance_vehicles,
      activeTrips: active_trips,
      pendingTrips: pending_trips,
      driversOnDuty: drivers_on_duty,
      utilization: utilization,
      fleetHealth: fleetHealth,
    };
  }
}

module.exports = DashboardService;
