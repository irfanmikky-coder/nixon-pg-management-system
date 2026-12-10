const BookingRequest = require('../models/BookingRequest');
const Room = require('../models/Room');
const Bed = require('../models/Bed');

const seedDemoBookings = async (customers, admin) => {
  const vikram = customers.find((c) => c.email === 'vikram.demo@example.com');
  const priya = customers.find((c) => c.email === 'priya.demo@example.com');
  if (!vikram) return { bookings: [], createdCount: 0 };

  const room201 = await Room.findOne({ roomNumber: '201' });
  const room103 = await Room.findOne({ roomNumber: '103' });
  const bed201A = room201 ? await Bed.findOne({ roomId: room201._id, bedNumber: 1 }) : null;

  const bookings = [];
  let createdCount = 0;

  if (room201) {
    const existingPending = await BookingRequest.findOne({
      customerId: vikram._id,
      roomId: room201._id,
      status: 'PENDING',
    });

    if (!existingPending) {
      const booking = await BookingRequest.create({
        customerId: vikram._id,
        roomId: room201._id,
        preferredBedId: bed201A ? bed201A._id : null,
        requestedSharingType: room201.sharingType,
        requestedACType: room201.airConditioning,
        requestedMoveInDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        message: 'Looking for a quiet 2-sharing AC room starting next week.',
        status: 'PENDING',
      });
      bookings.push(booking);
      createdCount += 1;
    } else {
      bookings.push(existingPending);
    }
  }

  if (priya && room103) {
    const existingApproved = await BookingRequest.findOne({
      customerId: priya._id,
      roomId: room103._id,
      status: 'APPROVED',
    });

    if (!existingApproved) {
      const booking = await BookingRequest.create({
        customerId: priya._id,
        roomId: room103._id,
        requestedSharingType: room103.sharingType,
        requestedACType: room103.airConditioning,
        requestedMoveInDate: new Date('2026-09-01T00:00:00.000Z'),
        message: 'Joining for semester accommodation.',
        status: 'APPROVED',
        reviewedBy: admin ? admin._id : null,
        reviewedAt: new Date('2026-08-25T10:00:00.000Z'),
      });
      bookings.push(booking);
      createdCount += 1;
    } else {
      bookings.push(existingApproved);
    }
  }

  return { bookings, createdCount };
};

module.exports = seedDemoBookings;
