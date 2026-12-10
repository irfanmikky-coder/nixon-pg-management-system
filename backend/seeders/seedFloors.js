const Floor = require('../models/Floor');
const { FLOOR_DEFINITIONS } = require('./seedConfig');

const seedFloors = async () => {
  const floors = [];
  let createdCount = 0;

  for (const def of FLOOR_DEFINITIONS) {
    let floor = await Floor.findOne({ floorNumber: def.floorNumber });
    if (!floor) {
      floor = await Floor.create({
        floorNumber: def.floorNumber,
        floorName: def.floorName,
        description: def.description,
        isActive: true,
      });
      createdCount += 1;
    }
    floors.push(floor);
  }

  return { floors, createdCount, totalCount: floors.length };
};

module.exports = seedFloors;
