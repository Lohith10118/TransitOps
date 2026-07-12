const AnalyticsRepository = require('../repositories/analytics.repository');

class AnalyticsService {
  constructor() {
    this.analyticsRepository = new AnalyticsRepository();
  }

  async getFuelEfficiency() {
    return await this.analyticsRepository.getFuelEfficiencyReport();
  }

  async getOperationalCosts() {
    return await this.analyticsRepository.getOperationalCostReport();
  }

  async getVehicleRoi() {
    return await this.analyticsRepository.getVehicleRoiReport();
  }

  /**
   * Convert an array of JSON objects to CSV string
   * @param {Array<object>} data 
   * @returns {string} CSV content
   */
  jsonToCsv(data) {
    if (!data || data.length === 0) {
      return '';
    }

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map(header => {
        const val = row[header];
        if (typeof val === 'string') {
          // Escape quotes
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val === null || val === undefined ? '' : val;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\r\n');
  }

  /**
   * Generate CSV export based on report type
   * @param {string} type 'fuel' | 'costs' | 'roi'
   * @returns {Promise<{ filename: string, csv: string }>} CSV data
   */
  async exportReportToCsv(type) {
    let data = [];
    let filename = 'report';

    switch (type) {
      case 'fuel':
        data = await this.getFuelEfficiency();
        filename = `fuel_efficiency_report_${new Date().toISOString().slice(0, 10)}.csv`;
        break;
      case 'costs':
        data = await this.getOperationalCosts();
        filename = `operational_costs_report_${new Date().toISOString().slice(0, 10)}.csv`;
        break;
      case 'roi':
        data = await this.getVehicleRoi();
        filename = `vehicle_roi_report_${new Date().toISOString().slice(0, 10)}.csv`;
        break;
      default:
        throw new Error('Invalid report type requested for CSV export');
    }

    const csv = this.jsonToCsv(data);
    return { filename, csv };
  }
}

module.exports = AnalyticsService;
