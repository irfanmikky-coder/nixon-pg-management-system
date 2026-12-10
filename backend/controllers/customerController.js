const fs = require('fs');
const User = require('../models/User');
const Student = require('../models/Student');
const Allocation = require('../models/Allocation');
const ApiError = require('../utils/ApiError');
const { sendSuccess, buildPagination } = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { safeDeleteUpload, resolvePrivateDocumentPath } = require('../middleware/uploadMiddleware');

const getMyProfile = asyncHandler(async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id }).lean();
  const activeAllocation = student
    ? await Allocation.findOne({ studentId: student._id, status: 'ACTIVE' })
        .populate('roomId', 'roomNumber sharingType airConditioning rentPerBed')
        .populate('bedId', 'bedLabel bedNumber')
        .lean()
    : null;

  return sendSuccess(res, {
    message: 'Customer profile retrieved successfully',
    data: {
      user: req.user,
      studentProfile: student
        ? {
            _id: student._id,
            fullName: student.fullName,
            phone: student.phone,
            email: student.email,
            address: student.address,
            emergencyContact: student.emergencyContact,
            joiningDate: student.joiningDate,
            isActive: student.isActive,
          }
        : null,
      activeAllocation,
    },
  });
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const { name, phone, address, emergencyContact } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) throw ApiError.notFound('User not found');

  if (name) user.name = name.trim();
  if (phone) user.phone = phone.trim();
  await user.save();

  let student = await Student.findOne({ userId: user._id });
  if (student) {
    if (name) student.fullName = name.trim();
    if (phone) student.phone = phone.trim();
    if (address !== undefined) student.address = address;
    if (emergencyContact !== undefined) student.emergencyContact = emergencyContact;
    await student.save();
  } else if (address || emergencyContact) {
    student = await Student.create({
      userId: user._id,
      fullName: user.name,
      phone: user.phone,
      email: user.email,
      address: address || '',
      emergencyContact: emergencyContact || {},
    });
  }

  return sendSuccess(res, {
    message: 'Profile updated successfully',
    data: { user, studentProfile: student },
  });
});

const listCustomers = asyncHandler(async (req, res) => {
  const { search, isActive, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (isActive !== undefined && isActive !== '') {
    filter.isActive = isActive === 'true';
  }
  if (search) {
    const regex = { $regex: String(search).trim(), $options: 'i' };
    filter.$or = [{ fullName: regex }, { email: regex }, { phone: regex }];
  }

  const safeLimit = Math.max(1, Number(limit) || 20);
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [students, total] = await Promise.all([
    Student.find(filter)
      .populate('userId', 'name email role isActive')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Student.countDocuments(filter),
  ]);

  const activeAllocs = await Allocation.find({
    studentId: { $in: students.map((s) => s._id) },
    status: 'ACTIVE',
  })
    .populate('roomId', 'roomNumber')
    .populate('bedId', 'bedLabel')
    .lean();

  const allocByStudent = new Map(activeAllocs.map((a) => [String(a.studentId), a]));
  const enriched = students.map((s) => ({
    ...s,
    activeAllocation: allocByStudent.get(String(s._id)) || null,
  }));

  return sendSuccess(res, {
    message: 'Students/residents retrieved successfully',
    data: enriched,
    pagination: buildPagination({ page: safePage, limit: safeLimit, total }),
  });
});

const getCustomerById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('userId', 'name email phone role isActive')
    .lean();
  if (!student) throw ApiError.notFound('Student record not found');

  const allocations = await Allocation.find({ studentId: student._id })
    .populate('roomId', 'roomNumber sharingType airConditioning')
    .populate('bedId', 'bedLabel')
    .sort({ createdAt: -1 })
    .lean();

  return sendSuccess(res, {
    message: 'Student details retrieved successfully',
    data: { ...student, allocations },
  });
});

const createStudent = asyncHandler(async (req, res) => {
  const { fullName, phone, email, address, emergencyContact, joiningDate, userId } = req.body;

  const existing = await Student.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw ApiError.conflict('A student record with this email already exists');
  }

  let linkedUserId = userId || null;
  if (!linkedUserId) {
    const matchedUser = await User.findOne({ email: email.toLowerCase().trim(), role: 'CUSTOMER' });
    if (matchedUser) linkedUserId = matchedUser._id;
  }

  const student = await Student.create({
    userId: linkedUserId,
    fullName,
    phone,
    email,
    address: address || '',
    emergencyContact: emergencyContact || {},
    joiningDate: joiningDate || new Date(),
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Student registered successfully',
    data: student,
  });
});

const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) throw ApiError.notFound('Student record not found');

  const allowed = ['fullName', 'phone', 'email', 'address', 'emergencyContact', 'joiningDate', 'isActive'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      student[key] = req.body[key];
    }
  }
  await student.save();

  return sendSuccess(res, {
    message: 'Student updated successfully',
    data: student,
  });
});

const deactivateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) throw ApiError.notFound('Student record not found');

  const activeAllocation = await Allocation.findOne({ studentId: student._id, status: 'ACTIVE' });
  if (activeAllocation) {
    throw ApiError.conflict('Cannot deactivate student with an active bed allocation. Vacate bed first.');
  }

  student.isActive = false;
  await student.save();

  if (student.userId) {
    await User.findByIdAndUpdate(student.userId, { $set: { isActive: false } });
  }

  return sendSuccess(res, {
    message: 'Student record deactivated successfully',
    data: student,
  });
});

const uploadIdentityDocument = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    if (req.file) safeDeleteUpload('documents', req.file.filename);
    throw ApiError.notFound('Student record not found');
  }

  if (!req.file) {
    throw ApiError.badRequest('Please select an identity document file (PDF, JPG, PNG, or WEBP)');
  }

  if (student.identityDocument?.fileName) {
    safeDeleteUpload('documents', student.identityDocument.fileName);
  }

  student.identityDocument = {
    docType: req.body.docType || 'ID_CARD',
    docNumberLast4: String(req.body.docNumberLast4 || '').slice(-4),
    fileName: req.file.filename,
    filePath: req.file.filename,
    mimeType: req.file.mimetype,
    uploadedAt: new Date(),
  };
  await student.save();

  return sendSuccess(res, {
    message: 'Identity document uploaded securely',
    data: student,
  });
});

const downloadIdentityDocument = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student || !student.identityDocument?.fileName) {
    throw ApiError.notFound('Identity document not found');
  }

  const safePath = resolvePrivateDocumentPath(student.identityDocument.fileName);
  if (!safePath || !fs.existsSync(safePath)) {
    throw ApiError.notFound('Stored identity document file is missing');
  }

  return res.sendFile(safePath);
});

module.exports = {
  getMyProfile,
  updateMyProfile,
  listCustomers,
  getCustomerById,
  createStudent,
  updateStudent,
  deactivateStudent,
  uploadIdentityDocument,
  downloadIdentityDocument,
};
