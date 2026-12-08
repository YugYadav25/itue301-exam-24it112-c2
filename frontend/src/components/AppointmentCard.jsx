const STATUS_COLORS = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#c2410c' },
  completed: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#4b5563' },
};

function formatDateDDMMYYYY(value) {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;

  return (
    <div className="appointment-card">
      <div className="appointment-header">
        <strong>#{appointmentNo}</strong>
        <span className="pill-badge" style={badgeStyle}>
          {status}
        </span>
      </div>

      <div>
        <strong>Doctor:</strong> {doctorName}
      </div>

      <div>
        <strong>Date:</strong> {formatDateDDMMYYYY(date)} | <strong>Slot:</strong>{' '}
        {timeSlot}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span>
          <strong>Visit:</strong> {visitType}
        </span>
        {visitType === 'video' && <span className="video-tag">VIDEO</span>}
      </div>

      <div>
        <strong>Fee:</strong> ₹{fee}
      </div>

      {status === 'booked' && onCancel && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(appointmentNo)}
          style={{ marginTop: '0.35rem' }}
        >
          Cancel
        </button>
      )}
    </div>
  );
}

export default AppointmentCard;
