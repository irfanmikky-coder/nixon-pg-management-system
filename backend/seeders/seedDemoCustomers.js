const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Student = require('../models/Student');

const DEMO_CUSTOMERS = [
  {
    name: 'Aarav Sharma',
    email: 'aarav.demo@example.com',
    phone: '9800000101',
    address: '42 MG Road, Pune, Maharashtra',
    emergencyContact: { name: 'Rajesh Sharma', phone: '9800000199', relation: 'Father' },
    joiningDate: new Date('2026-08-01T00:00:00.000Z'),
  },
  {
    name: 'Priya Nair',
    email: 'priya.demo@example.com',
    phone: '9800000102',
    address: '15 Park Street, Kochi, Kerala',
    emergencyContact: { name: 'Meera Nair', phone: '9800000299', relation: 'Mother' },
    joiningDate: new Date('2026-09-01T00:00:00.000Z'),
  },
  {
    name: 'Rohan Verma',
    email: 'rohan.demo@example.com',
    phone: '9800000103',
    address: '88 Civil Lines, Jaipur, Rajasthan',
    emergencyContact: { name: 'Anil Verma', phone: '9800000399', relation: 'Father' },
    joiningDate: new Date('2026-10-01T00:00:00.000Z'),
  },
  {
    name: 'Sneha Kulkarni',
    email: 'sneha.demo@example.com',
    phone: '9800000104',
    address: '21 FC Road, Nashik, Maharashtra',
    emergencyContact: { name: 'Sunil Kulkarni', phone: '9800000499', relation: 'Father' },
    joiningDate: new Date('2026-10-15T00:00:00.000Z'),
  },
  {
    name: 'Vikram Patel',
    email: 'vikram.demo@example.com',
    phone: '9800000105',
    address: '9 SG Highway, Ahmedabad, Gujarat',
    emergencyContact: { name: 'Kiran Patel', phone: '9800000599', relation: 'Brother' },
    joiningDate: new Date('2026-11-01T00:00:00.000Z'),
  },
];

const seedDemoCustomers = async () => {
  const demoPassword = process.env.DEMO_USER_PASSWORD || 'DemoCustomer@123';
  const passwordHash = await bcrypt.hash(demoPassword, 10);

  const customers = [];
  const students = [];
  let createdCustomers = 0;
  let createdStudents = 0;

  for (const item of DEMO_CUSTOMERS) {
    let user = await User.findOne({ email: item.email });
    if (!user) {
      user = await User.create({
        name: item.name,
        email: item.email,
        phone: item.phone,
        passwordHash,
        role: 'CUSTOMER',
        isActive: true,
      });
      createdCustomers += 1;
    }
    customers.push(user);

    let student = await Student.findOne({ email: item.email });
    if (!student) {
      student = await Student.create({
        userId: user._id,
        fullName: item.name,
        phone: item.phone,
        email: item.email,
        address: item.address,
        emergencyContact: item.emergencyContact,
        joiningDate: item.joiningDate,
        isActive: true,
      });
      createdStudents += 1;
    }
    students.push(student);
  }

  return { customers, students, createdCustomers, createdStudents };
};

module.exports = seedDemoCustomers;
