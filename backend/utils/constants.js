const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

const STATUS_SEQUENCE = ['booked', 'checked-in', 'in-consultation', 'completed'];

const ALL_STATUSES = [...STATUS_SEQUENCE, 'cancelled'];

/**
 * Normalizes a date string or Date object to UTC midnight so same-day queries match reliably.
 */
const normalizeDateUTC = (input) => {
  if (!input) return null;
  // If YYYY-MM-DD format, construct UTC midnight directly
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    const [year, month, day] = input.trim().split('-').map(Number);
    const d = new Date(Date.UTC(year, month - 1, day));
    if (
      d.getUTCFullYear() === year &&
      d.getUTCMonth() === month - 1 &&
      d.getUTCDate() === day
    ) {
      return d;
    }
    return null;
  }
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
};

module.exports = {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
  STATUS_SEQUENCE,
  ALL_STATUSES,
  normalizeDateUTC,
};
