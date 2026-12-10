const { sendSuccess } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { getAdminDashboardData, getCustomerDashboardData } = require('../services/dashboardService');
const { getBuildingAvailabilitySummary } = require('../services/availabilityService');

const getPublicOverview = asyncHandler(async (_req, res) => {
  const availability = await getBuildingAvailabilitySummary();
  return sendSuccess(res, {
    message: 'Nixon PG overview retrieved successfully',
    data: {
      buildingName: 'Nixon PG',
      totalFloors: 5,
      ...availability,
    },
  });
});

const getAdminDashboard = asyncHandler(async (_req, res) => {
  const data = await getAdminDashboardData();
  return sendSuccess(res, {
    message: 'Admin dashboard metrics retrieved successfully',
    data,
  });
});

const getCustomerDashboard = asyncHandler(async (req, res) => {
  const data = await getCustomerDashboardData(req.user._id);
  return sendSuccess(res, {
    message: 'Customer dashboard metrics retrieved successfully',
    data,
  });
});

module.exports = {
  getPublicOverview,
  getAdminDashboard,
  getCustomerDashboard,
};
