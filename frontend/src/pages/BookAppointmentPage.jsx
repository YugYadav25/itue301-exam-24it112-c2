import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function formatLocalDateInput(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isSlotPast(dateStr, slot) {
  if (!dateStr || !slot) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = slot.split(':').map(Number);
  const slotDateTime = new Date(year, month - 1, day, hour, minute, 0, 0);
  return slotDateTime <= new Date();
}

function getInitialSchedule() {
  const now = new Date();
  const todayStr = formatLocalDateInput(now);
  const firstOpenToday = TIME_SLOTS.find((slot) => !isSlotPast(todayStr, slot));
  if (firstOpenToday) {
    return { date: todayStr, timeSlot: firstOpenToday };
  }
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return { date: formatLocalDateInput(tomorrow), timeSlot: TIME_SLOTS[0] };
}

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const initialSchedule = getInitialSchedule();
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(initialSchedule.date);
  const [timeSlot, setTimeSlot] = useState(initialSchedule.timeSlot);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    let active = true;
    const fetchDoctors = async () => {
      try {
        const data = await apiRequest('/doctors');
        if (active) {
          const list = data.doctors || [];
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load doctors.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  const todayStr = formatLocalDateInput(new Date());
  const availableSlotsForDate = TIME_SLOTS.filter((slot) => !isSlotPast(date, slot));
  const selectedSlotIsPast = isSlotPast(date, timeSlot);

  const handleDateChange = (nextDate) => {
    setDate(nextDate);
    if (isSlotPast(nextDate, timeSlot)) {
      const firstOpen = TIME_SLOTS.find((slot) => !isSlotPast(nextDate, slot));
      if (firstOpen) {
        setTimeSlot(firstOpen);
      }
    }
  };

  // Derive payable fee during render instead of storing in separate state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const data = await apiRequest(
        '/appointments',
        {
          method: 'POST',
          body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
        },
        token
      );
      setBookedNo(data.appointment.appointmentNo);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book an Appointment</h1>
          <p className="page-subtitle">
            Choose a specialist, clinic date, and 30-minute consultation slot.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-outline">
          View My Appointments
        </Link>
      </div>

      {loadingDoctors ? (
        <div className="card state-card">
          <div className="spinner" />
          <p>Loading clinic specialists...</p>
        </div>
      ) : (
        <div className="booking-grid">
          <div className="card">
            <h2 className="card-title">Appointment Details</h2>
            <p className="card-description">
              Video visits automatically receive a 20% fee discount.
            </p>

            {error && <div className="alert alert-error">{error}</div>}
            {bookedNo && (
              <div className="alert alert-success">
                Booking confirmed! Your Appointment No is{' '}
                <strong>{bookedNo}</strong>.{' '}
                <Link
                  to="/my-appointments"
                  style={{ color: 'inherit', fontWeight: 700 }}
                >
                  View bookings →
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="doctor">Select Specialist</label>
                <select
                  id="doctor"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
                >
                  <option value="">-- Select Doctor --</option>
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                      {!doc.isAvailable ? ' [Currently Unavailable]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="date">Appointment Date</label>
                <input
                  id="date"
                  type="date"
                  min={todayStr}
                  value={date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <span className="field-label">Time Slot</span>
                <div className="slot-grid" role="group" aria-label="Time slots">
                  {TIME_SLOTS.map((slot) => {
                    const past = isSlotPast(date, slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={past}
                        className={`slot-pill ${
                          !past && timeSlot === slot ? 'selected' : ''
                        }`}
                        onClick={() => setTimeSlot(slot)}
                        title={past ? 'This time slot has already passed' : slot}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
                {availableSlotsForDate.length === 0 && (
                  <p style={{ color: 'var(--danger)', fontSize: '0.84rem', marginTop: '0.45rem' }}>
                    All morning slots (09:00–12:30) for today have passed. Please choose a future date.
                  </p>
                )}
              </div>

              <div className="form-group">
                <span className="field-label">Visit Type</span>
                <div className="visit-toggle" role="group" aria-label="Visit type">
                  <button
                    type="button"
                    className={`visit-option ${visitType === 'in-person' ? 'selected' : ''}`}
                    onClick={() => setVisitType('in-person')}
                  >
                    <span className="visit-option-title">In-Person Visit</span>
                    <span className="visit-option-sub">Standard clinic consultation</span>
                  </button>
                  <button
                    type="button"
                    className={`visit-option ${visitType === 'video' ? 'selected' : ''}`}
                    onClick={() => setVisitType('video')}
                  >
                    <span className="visit-option-title">Video Consultation</span>
                    <span className="visit-option-sub">20% discount applied</span>
                  </button>
                </div>
              </div>

              <div className="fee-banner">
                <span>Payable fee:</span>
                <span>₹{selectedDoctor ? payableFee : '—'}</span>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.72rem' }}
                disabled={submitting || !doctorId || selectedSlotIsPast}
              >
                {submitting ? 'Confirming Booking...' : 'Confirm Appointment'}
              </button>
            </form>
          </div>

          <aside className="card">
            <div className="summary-banner">
              <img
                src="https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=80"
                alt="Medical consultation equipment"
                onError={(e) => {
                  e.currentTarget.parentElement.style.display = 'none';
                }}
              />
            </div>
            <h2 className="card-title">Booking Summary</h2>
            <p className="card-description">
              Review your selections before confirming.
            </p>

            <div className="summary-row">
              <span>Specialist</span>
              <span>{selectedDoctor ? selectedDoctor.name : 'Not selected'}</span>
            </div>
            <div className="summary-row">
              <span>Department</span>
              <span>{selectedDoctor ? selectedDoctor.specialization : '—'}</span>
            </div>
            <div className="summary-row">
              <span>Availability</span>
              <span>
                {selectedDoctor
                  ? selectedDoctor.isAvailable
                    ? 'Available'
                    : 'Unavailable'
                  : '—'}
              </span>
            </div>
            <div className="summary-row">
              <span>Date</span>
              <span>{date}</span>
            </div>
            <div className="summary-row">
              <span>Time Slot</span>
              <span>{selectedSlotIsPast ? 'No open slot' : timeSlot}</span>
            </div>
            <div className="summary-row">
              <span>Visit Type</span>
              <span>{visitType === 'video' ? 'Video (20% off)' : 'In-Person'}</span>
            </div>
            <div className="summary-row">
              <span>Base Fee</span>
              <span>{selectedDoctor ? `₹${selectedDoctor.consultationFee}` : '—'}</span>
            </div>
            <div className="summary-row" style={{ fontSize: '1rem', paddingTop: '0.8rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--text)' }}>Total Payable</span>
              <span style={{ fontWeight: 800, color: 'var(--primary)' }}>
                ₹{selectedDoctor ? payableFee : '—'}
              </span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default BookAppointmentPage;
