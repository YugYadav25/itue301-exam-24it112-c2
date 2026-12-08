const STATUS_COLORS = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#c2410c' },
  completed: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#f1f5f9', color: '#475569' },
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

function getInitials(name) {
  return String(name || 'DR')
    .replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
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
    <article className="appointment-card">
      <div className="appointment-header">
        <span className="appointment-no">#{appointmentNo}</span>
        <span className="pill-badge" style={badgeStyle}>
          {status}
        </span>
      </div>

      <div className="appointment-doctor">
        <span className="doctor-initials" aria-hidden="true">
          {getInitials(doctorName)}
        </span>
        <div>
          <div className="doctor-name">{doctorName}</div>
        </div>
      </div>

      <div className="appointment-meta">
        <div>
          <span className="meta-label">Date</span>
          <span className="meta-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div>
          <span className="meta-label">Time Slot</span>
          <span className="meta-value">{timeSlot}</span>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <span className="meta-label">Visit Type</span>
          <div className="visit-row">
            <span className="meta-value">{visitType}</span>
            {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          </div>
        </div>
      </div>

      <div className="appointment-footer">
        <div>
          <span className="meta-label">Consultation Fee</span>
          <span className="fee-amount">₹{fee}</span>
        </div>

        {status === 'booked' && onCancel && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}

export default AppointmentCard;
