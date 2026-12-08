const mongoose = require('mongoose');
const {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
  normalizeDateUTC,
} = require('../utils/constants');

const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid doctorId is required.',
    });
  }

  const normalizedDate = normalizeDateUTC(date);
  if (!normalizedDate) {
    return res.status(400).json({
      success: false,
      message: 'A valid appointment date is required.',
    });
  }

  const now = new Date();
  const todayLocalMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const selectedLocalMidnight = new Date(
    normalizedDate.getUTCFullYear(),
    normalizedDate.getUTCMonth(),
    normalizedDate.getUTCDate()
  );

  if (selectedLocalMidnight < todayLocalMidnight) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${ALLOWED_TIME_SLOTS.join(', ')}`,
    });
  }

  const [slotHour, slotMinute] = timeSlot.split(':').map(Number);
  const slotDateTime = new Date(
    normalizedDate.getUTCFullYear(),
    normalizedDate.getUTCMonth(),
    normalizedDate.getUTCDate(),
    slotHour,
    slotMinute,
    0,
    0
  );

  if (slotDateTime <= now) {
    return res.status(400).json({
      success: false,
      message:
        'Selected time slot has already passed. Please choose an upcoming time slot or future date.',
    });
  }

  if (visitType !== undefined && !ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `visitType must be one of: ${ALLOWED_VISIT_TYPES.join(', ')}`,
    });
  }

  req.normalizedDate = normalizedDate;
  next();
};

module.exports = validateAppointment;
