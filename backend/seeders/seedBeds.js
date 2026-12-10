const Bed = require('../models/Bed');
const { BED_LETTERS } = require('./seedConfig');

const seedBeds = async (rooms) => {
  const beds = [];
  let createdCount = 0;

  for (const room of rooms) {
    for (let i = 1; i <= room.capacity; i += 1) {
      const letter = BED_LETTERS[i - 1] || String(i);
      const bedLabel = `${room.roomNumber}-${letter}`;

      let bed = await Bed.findOne({ roomId: room._id, bedNumber: i });
      if (!bed) {
        bed = await Bed.create({
          bedNumber: i,
          roomId: room._id,
          bedLabel,
          status: 'AVAILABLE',
        });
        createdCount += 1;
      }

      beds.push(bed);
    }
  }

  return { beds, createdCount, totalCount: beds.length };
};

module.exports = seedBeds;
