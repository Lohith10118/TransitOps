const DashboardService = require('../services/dashboard.service');
const { sendSuccess } = require('../utils/response');

class DashboardController {
  constructor() {
    this.dashboardService = new DashboardService();
  }

  getKpis = async (req, res) => {
    const result = await this.dashboardService.getDashboardKpis();
    return sendSuccess(res, result, 'Dashboard metrics resolved successfully');
  };
}

module.exports = new DashboardController();
