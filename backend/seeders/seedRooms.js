const Room = require('../models/Room');
const { ROOM_TEMPLATES } = require('./seedConfig');

const seedRooms = async (floors) => {
  const rooms = [];
  let createdCount = 0;

  for (const floor of floors) {
    for (const template of ROOM_TEMPLATES) {
      const roomNumber = `${floor.floorNumber}${template.slot}`;
      let room = await Room.findOne({ roomNumber });

      if (!room) {
        room = await Room.create({
          roomNumber,
          floorId: floor._id,
          sharingType: template.sharingType,
          capacity: template.capacity,
          airConditioning: template.airConditioning,
          rentPerBed: template.rentPerBed,
          description: `${template.description} Located on ${floor.floorName}.`,
          amenities: template.amenities,
          images: [],
          isActive: true,
          isUnderMaintenance: false,
        });
        createdCount += 1;
      }

      rooms.push(room);
    }
  }

  return { rooms, createdCount, totalCount: rooms.length };
};

module.exports = seedRooms;
