const BUILDING_NAME = 'Nixon PG';

const FLOOR_DEFINITIONS = [
  { floorNumber: 1, floorName: 'First Floor', description: 'Ground-level access, quiet study wing, and reception proximity' },
  { floorNumber: 2, floorName: 'Second Floor', description: 'Well-ventilated corridor with high-speed Wi-Fi mesh node' },
  { floorNumber: 3, floorName: 'Third Floor', description: 'Mid-rise floor with balcony lounge and RO water point' },
  { floorNumber: 4, floorName: 'Fourth Floor', description: 'Upper residential floor with abundant natural sunlight' },
  { floorNumber: 5, floorName: 'Fifth Floor', description: 'Top floor with terrace access and quiet study environment' },
];

// Room template per floor: Room 01 (2), Room 02 (2), Room 03 (3), Room 04 (4), Room 05 (5) => 16 beds/floor
const ROOM_TEMPLATES = [
  {
    slot: '01',
    sharingType: 2,
    capacity: 2,
    airConditioning: 'AC',
    rentPerBed: 9500,
    amenities: ['AC', 'Wi-Fi', 'Attached Bathroom', 'Study Desk', 'Wardrobe', 'Geyser'],
    description: 'Twin-sharing air-conditioned room with individual wardrobes, study desks, and attached bathroom.',
  },
  {
    slot: '02',
    sharingType: 2,
    capacity: 2,
    airConditioning: 'NON_AC',
    rentPerBed: 7500,
    amenities: ['Ceiling Fan', 'Wi-Fi', 'Attached Bathroom', 'Study Desk', 'Wardrobe', 'Geyser'],
    description: 'Spacious twin-sharing non-AC room with cross-ventilation, personal storage, and attached bath.',
  },
  {
    slot: '03',
    sharingType: 3,
    capacity: 3,
    airConditioning: 'AC',
    rentPerBed: 8000,
    amenities: ['AC', 'Wi-Fi', 'Attached Bathroom', 'Wardrobe', 'Study Desk', 'Power Backup'],
    description: 'Comfortable 3-sharing AC room designed for students and young professionals.',
  },
  {
    slot: '04',
    sharingType: 4,
    capacity: 4,
    airConditioning: 'NON_AC',
    rentPerBed: 6000,
    amenities: ['Ceiling Fan', 'Wi-Fi', 'Shared Bathroom', 'Lockable Wardrobe', 'Power Backup'],
    description: 'Value 4-sharing non-AC room with individual beds, lockers, and high-speed Wi-Fi.',
  },
  {
    slot: '05',
    sharingType: 5,
    capacity: 5,
    airConditioning: 'NON_AC',
    rentPerBed: 5200,
    amenities: ['Ceiling Fan', 'Wi-Fi', 'Shared Bathroom', 'Lockable Wardrobe', 'RO Water Access'],
    description: 'Budget-friendly 5-sharing non-AC dormitory room with full PG dining and laundry access.',
  },
];

const BED_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

module.exports = {
  BUILDING_NAME,
  FLOOR_DEFINITIONS,
  ROOM_TEMPLATES,
  BED_LETTERS,
};
