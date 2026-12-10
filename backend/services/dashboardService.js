const Floor = require('../models/Floor');
const Room = require('../models/Room');
const Bed = require('../models/Bed');
const Allocation = require('../models/Allocation');
const BookingRequest = require('../models/BookingRequest');
const RentRecord = require('../models/RentRecord');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');
const Maintenance = require('../models/Maintenance');
const Student = require('../models/Student');
const { getBuildingAvailabilitySummary, getRoomsWithAvailability } = require('./availabilityService');

const getAdminDashboardData = async () => {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [
    totalFloors,
    availability,
    allRoomsData,
    pendingBookingsCount,
    openMaintenanceCount,
    rentRecordsThisMonth,
    allRentAgg,
    monthlyExpenseAgg,
    monthlyPaymentsAgg,
    monthlyExpensesSeriesAgg,
    paymentStatusAgg,
  ] = await Promise.all([
    Floor.countDocuments({ isActive: true }),
    getBuildingAvailabilitySummary(),
    getRoomsWithAvailability({ includeInactive: false, limit: 500, page: 1 }),
    BookingRequest.countDocuments({ status: 'PENDING' }),
    Maintenance.countDocuments({ status: { $in: ['OPEN', 'IN_PROGRESS'] } }),
    RentRecord.aggregate([
      { $match: { month: currentMonth, year: currentYear } },
      {
        $group: {
          _id: null,
          expectedMonthlyRent: { $sum: '$amountDue' },
          collectedRentThisMonth: { $sum: '$amountPaid' },
          pendingRentThisMonth: { $sum: '$balance' },
        },
      },
    ]),
    RentRecord.aggregate([
      {
        $group: {
          _id: null,
          totalCollectedRent: { $sum: '$amountPaid' },
          totalPendingRent: { $sum: '$balance' },
          totalExpectedRent: { $sum: '$amountDue' },
        },
      },
    ]),
    Expense.aggregate([
      {
        $match: {
          isVoided: false,
          expenseDate: {
            $gte: new Date(currentYear, currentMonth - 1, 1),
            $lte: new Date(currentYear, currentMonth, 0, 23, 59, 59, 999),
          },
        },
      },
      { $group: { _id: null, monthlyExpenses: { $sum: '$amount' } } },
    ]),
    Payment.aggregate([
      {
        $group: {
          _id: { year: { $year: '$paymentDate' }, month: { $month: '$paymentDate' } },
          revenue: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Expense.aggregate([
      { $match: { isVoided: false } },
      {
        $group: {
          _id: { year: { $year: '$expenseDate' }, month: { $month: '$expenseDate' } },
          expenses: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    RentRecord.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amountDue' } } },
    ]),
  ]);

  // Floor occupancy chart data
  const floorMap = new Map();
  const acMap = {
    AC: { type: 'AC', totalBeds: 0, occupiedBeds: 0, availableBeds: 0 },
    NON_AC: { type: 'NON_AC', totalBeds: 0, occupiedBeds: 0, availableBeds: 0 },
  };
  const sharingMap = new Map();

  for (const r of allRoomsData.rooms) {
    const fNum = r.floorId?.floorNumber || 0;
    const fName = r.floorId?.floorName || `Floor ${fNum}`;
    if (!floorMap.has(fNum)) {
      floorMap.set(fNum, { floorNumber: fNum, floorName: fName, totalBeds: 0, occupiedBeds: 0, availableBeds: 0 });
    }
    const fEntry = floorMap.get(fNum);
    fEntry.totalBeds += r.totalBeds;
    fEntry.occupiedBeds += r.occupiedBeds;
    fEntry.availableBeds += r.availableBeds;

    const acEntry = acMap[r.airConditioning];
    if (acEntry) {
      acEntry.totalBeds += r.totalBeds;
      acEntry.occupiedBeds += r.occupiedBeds;
      acEntry.availableBeds += r.availableBeds;
    }

    const sKey = `${r.sharingType}-Sharing`;
    if (!sharingMap.has(sKey)) {
      sharingMap.set(sKey, { sharing: sKey, rooms: 0, totalBeds: 0, occupiedBeds: 0, availableBeds: 0 });
    }
    const sEntry = sharingMap.get(sKey);
    sEntry.rooms += 1;
    sEntry.totalBeds += r.totalBeds;
    sEntry.occupiedBeds += r.occupiedBeds;
    sEntry.availableBeds += r.availableBeds;
  }

  // Merge revenue & expenses monthly series
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const financeMap = new Map();
  for (const p of monthlyPaymentsAgg) {
    const key = `${p._id.year}-${String(p._id.month).padStart(2, '0')}`;
    financeMap.set(key, {
      period: `${monthNames[p._id.month - 1]} ${p._id.year}`,
      revenue: p.revenue,
      expenses: 0,
    });
  }
  for (const e of monthlyExpensesSeriesAgg) {
    const key = `${e._id.year}-${String(e._id.month).padStart(2, '0')}`;
    if (!financeMap.has(key)) {
      financeMap.set(key, {
        period: `${monthNames[e._id.month - 1]} ${e._id.year}`,
        revenue: 0,
        expenses: 0,
      });
    }
    financeMap.get(key).expenses = e.expenses;
  }

  const thisMonthRent = rentRecordsThisMonth[0] || {
    expectedMonthlyRent: 0,
    collectedRentThisMonth: 0,
    pendingRentThisMonth: 0,
  };
  const allRent = allRentAgg[0] || {
    totalCollectedRent: 0,
    totalPendingRent: 0,
    totalExpectedRent: 0,
  };
  const monthExpense = monthlyExpenseAgg[0] || { monthlyExpenses: 0 };

  return {
    cards: {
      totalFloors,
      totalRooms: availability.totalRooms,
      totalBeds: availability.totalBeds,
      occupiedBeds: availability.occupiedBeds,
      availableBeds: availability.availableBeds,
      reservedBeds: availability.reservedBeds,
      maintenanceBeds: availability.maintenanceBeds,
      fullRooms: availability.fullRooms,
      availableRooms: availability.availableRooms,
      occupancyPercentage: availability.occupancyPercentage,
      expectedMonthlyRent: thisMonthRent.expectedMonthlyRent,
      collectedRent: allRent.totalCollectedRent,
      pendingRent: allRent.totalPendingRent,
      monthlyRevenue: thisMonthRent.collectedRentThisMonth,
      monthlyExpenses: monthExpense.monthlyExpenses,
      pendingBookingsCount,
      openMaintenanceCount,
    },
    charts: {
      monthlyFinance: Array.from(financeMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([, val]) => val),
      occupancyByFloor: Array.from(floorMap.values()).sort((a, b) => a.floorNumber - b.floorNumber),
      acVsNonAc: Object.values(acMap),
      sharingDistribution: Array.from(sharingMap.values()),
      paymentStatus: paymentStatusAgg.map((item) => ({
        status: item._id,
        count: item.count,
        amount: item.amount,
      })),
    },
  };
};

const getCustomerDashboardData = async (customerUserId) => {
  const [availability, bookingRequests, student] = await Promise.all([
    getBuildingAvailabilitySummary(),
    BookingRequest.find({ customerId: customerUserId })
      .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed')
      .populate('preferredBedId', 'bedLabel bedNumber')
      .sort({ createdAt: -1 })
      .lean(),
    Student.findOne({ userId: customerUserId }).lean(),
  ]);

  let activeAllocation = null;
  let recentRentRecords = [];

  if (student) {
    activeAllocation = await Allocation.findOne({ studentId: student._id, status: 'ACTIVE' })
      .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed')
      .populate('bedId', 'bedLabel bedNumber')
      .lean();

    recentRentRecords = await RentRecord.find({ studentId: student._id })
      .sort({ year: -1, month: -1 })
      .limit(6)
      .lean();
  }

  return {
    pgInfo: {
      name: 'Nixon PG',
      totalFloors: 5,
      ...availability,
    },
    bookingRequests,
    activeAllocation,
    recentRentRecords,
  };
};

module.exports = {
  getAdminDashboardData,
  getCustomerDashboardData,
};
