const AnalyticsService = require('../services/analytics.service');
const { sendSuccess } = require('../utils/response');

class AnalyticsController {
  constructor() {
    this.analyticsService = new AnalyticsService();
  }

  getFuelEfficiency = async (req, res) => {
    const result = await this.analyticsService.getFuelEfficiency();
    return sendSuccess(res, result, 'Fuel efficiency analytics resolved successfully');
  };

  getOperationalCosts = async (req, res) => {
    const result = await this.analyticsService.getOperationalCosts();
    return sendSuccess(res, result, 'Operational costs analytics resolved successfully');
  };

  getVehicleRoi = async (req, res) => {
    const result = await this.analyticsService.getVehicleRoi();
    return sendSuccess(res, result, 'Vehicle ROI metrics resolved successfully');
  };

  exportCsv = async (req, res) => {
    const { type } = req.query; // 'fuel' | 'costs' | 'roi'
    const { filename, csv } = await this.analyticsService.exportReportToCsv(type);
    
    // Set headers to trigger browser CSV file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(csv);
  };
}

module.exports = new AnalyticsController();
