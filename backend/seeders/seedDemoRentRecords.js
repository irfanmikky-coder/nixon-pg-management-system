const RentRecord = require('../models/RentRecord');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');
const Maintenance = require('../models/Maintenance');
const Room = require('../models/Room');

const seedDemoRentRecords = async (allocations, admin) => {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const rentRecords = [];
  let createdRents = 0;
  let createdPayments = 0;

  for (let idx = 0; idx < allocations.length; idx += 1) {
    const alloc = allocations[idx];
    let record = await RentRecord.findOne({
      allocationId: alloc._id,
      month: currentMonth,
      year: currentYear,
    });

    if (!record) {
      const dueDate = new Date(currentYear, currentMonth - 1, 5);
      // Create varied realistic states: idx 0 PAID, idx 1 PARTIAL, idx 2 PENDING/OVERDUE
      const amountDue = alloc.monthlyRent;
      let amountPaid = 0;
      let status = now > dueDate ? 'OVERDUE' : 'PENDING';

      if (idx === 0) {
        amountPaid = amountDue;
        status = 'PAID';
      } else if (idx === 1) {
        amountPaid = Math.round(amountDue / 2);
        status = 'PARTIAL';
      }

      const balance = Math.max(0, amountDue - amountPaid);

      record = await RentRecord.create({
        studentId: alloc.studentId,
        allocationId: alloc._id,
        month: currentMonth,
        year: currentYear,
        amountDue,
        amountPaid,
        balance,
        dueDate,
        status,
        notes: 'Demo seeded monthly rent record',
      });
      createdRents += 1;

      if (amountPaid > 0 && admin) {
        const receiptNumber = `NPG-DEMO-${currentYear}${String(currentMonth).padStart(2, '0')}-${idx + 1}`;
        const existingPayment = await Payment.findOne({ receiptNumber });
        if (!existingPayment) {
          await Payment.create({
            studentId: alloc.studentId,
            rentRecordId: record._id,
            amount: amountPaid,
            paymentMethod: idx === 0 ? 'UPI' : 'CASH',
            transactionReference: idx === 0 ? `DEMO-UPI-${currentYear}0${idx + 1}` : 'CASH-COUNTER',
            paymentDate: new Date(),
            notes: 'Demo payment entry (manually recorded)',
            recordedBy: admin._id,
            isManuallyRecorded: true,
            receiptNumber,
          });
          createdPayments += 1;
        }
      }
    }

    rentRecords.push(record);
  }

  // Seed sample Expenses (idempotent check by description)
  let createdExpenses = 0;
  if (admin) {
    const sampleExpenses = [
      {
        category: 'ELECTRICITY',
        description: 'Demo - Monthly Building Electricity Bill',
        amount: 14500,
        paymentMethod: 'BANK_TRANSFER',
      },
      {
        category: 'INTERNET',
        description: 'Demo - High-Speed Fiber Broadband Subscription',
        amount: 4200,
        paymentMethod: 'UPI',
      },
      {
        category: 'CLEANING',
        description: 'Demo - Housekeeping & Sanitation Supplies',
        amount: 3100,
        paymentMethod: 'CASH',
      },
    ];

    for (const exp of sampleExpenses) {
      const exists = await Expense.findOne({ description: exp.description });
      if (!exists) {
        await Expense.create({
          ...exp,
          expenseDate: new Date(),
          recordedBy: admin._id,
        });
        createdExpenses += 1;
      }
    }
  }

  // Seed sample Maintenance tasks
  let createdMaintenance = 0;
  const room203 = await Room.findOne({ roomNumber: '203' });
  const room305 = await Room.findOne({ roomNumber: '305' });

  const sampleTasks = [
    {
      roomId: room203 ? room203._id : null,
      title: 'Demo - AC Filter Servicing',
      description: 'Routine seasonal AC filter cleaning and cooling check.',
      category: 'AC_REPAIR',
      priority: 'MEDIUM',
      status: 'OPEN',
      expenseAmount: 800,
    },
    {
      roomId: room305 ? room305._id : null,
      title: 'Demo - Bathroom Tap Washer Replacement',
      description: 'Replaced leaking washbasin tap washer.',
      category: 'PLUMBING',
      priority: 'LOW',
      status: 'COMPLETED',
      expenseAmount: 350,
      completedDate: new Date(),
    },
  ];

  for (const task of sampleTasks) {
    const exists = await Maintenance.findOne({ title: task.title });
    if (!exists) {
      await Maintenance.create(task);
      createdMaintenance += 1;
    }
  }

  return {
    rentRecords,
    createdRents,
    createdPayments,
    createdExpenses,
    createdMaintenance,
  };
};

module.exports = seedDemoRentRecords;
