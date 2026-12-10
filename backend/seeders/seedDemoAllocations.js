const Allocation = require('../models/Allocation');
const Bed = require('../models/Bed');
const Room = require('../models/Room');

const DEMO_ALLOCATION_SPECS = [
  // Fill room 101 completely (2/2 occupied -> FULL)
  { studentEmail: 'aarav.demo@example.com', roomNumber: '101', bedNumber: 1, securityDeposit: 15000 },
  { studentEmail: 'rohan.demo@example.com', roomNumber: '101', bedNumber: 2, securityDeposit: 15000 },
  // Partially fill room 103 (1/3 occupied -> AVAILABLE)
  { studentEmail: 'priya.demo@example.com', roomNumber: '103', bedNumber: 1, securityDeposit: 12000 },
  // Partially fill room 204 (1/4 occupied -> AVAILABLE)
  { studentEmail: 'sneha.demo@example.com', roomNumber: '204', bedNumber: 1, securityDeposit: 10000 },
];

const seedDemoAllocations = async (students) => {
  const allocations = [];
  let createdCount = 0;

  for (const spec of DEMO_ALLOCATION_SPECS) {
    const student = students.find((s) => s.email === spec.studentEmail);
    if (!student) continue;

    const room = await Room.findOne({ roomNumber: spec.roomNumber });
    if (!room) continue;

    const bed = await Bed.findOne({ roomId: room._id, bedNumber: spec.bedNumber });
    if (!bed) continue;

    let allocation = await Allocation.findOne({ bedId: bed._id, status: 'ACTIVE' });
    if (!allocation) {
      // Also check if student already has an active allocation
      const existingStudentAlloc = await Allocation.findOne({ studentId: student._id, status: 'ACTIVE' });
      if (existingStudentAlloc) {
        allocations.push(existingStudentAlloc);
        continue;
      }

      allocation = await Allocation.create({
        studentId: student._id,
        customerId: student.userId,
        roomId: room._id,
        bedId: bed._id,
        startDate: student.joiningDate || new Date(),
        monthlyRent: room.rentPerBed,
        securityDeposit: spec.securityDeposit,
        status: 'ACTIVE',
      });

      bed.status = 'OCCUPIED';
      await bed.save();
      createdCount += 1;
    }

    allocations.push(allocation);
  }

  return { allocations, createdCount };
};

module.exports = seedDemoAllocations;
