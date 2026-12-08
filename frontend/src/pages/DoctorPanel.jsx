import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

function DoctorPanel() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [appointmentId, setAppointmentId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const data = await apiRequest('/doctors');
        setDoctors(data.doctors || []);
      } catch (err) {
        setError(err.message || 'Unable to load doctors.');
      }
    };
    loadDoctors();
  }, []);

  const handleToggleAvailability = async (doctorId) => {
    setError('');
    setMessage('');
    try {
      const data = await apiRequest(
        `/doctors/${doctorId}`,
        { method: 'PATCH' },
        token
      );
      setDoctors((prev) =>
        prev.map((d) => (d._id === data.doctor._id ? data.doctor : d))
      );
      setMessage(
        `${data.doctor.name} is now ${
          data.doctor.isAvailable ? 'Available' : 'Unavailable'
        }.`
      );
    } catch (err) {
      setError(err.message || 'Failed to update availability.');
    }
  };

  const handleAdvanceStatus = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const data = await apiRequest(
        `/appointments/${appointmentId.trim()}/status`,
        { method: 'PATCH' },
        token
      );
      setMessage(
        `Appointment ${data.appointment.appointmentNo} moved to "${data.appointment.status}".`
      );
      setAppointmentId('');
    } catch (err) {
      setError(err.message || 'Failed to advance appointment status.');
    }
  };

  return (
    <div className="container">
      <h2 style={{ marginBottom: '1rem' }}>Doctor Panel</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h3 style={{ marginBottom: '0.75rem' }}>Appointment Status Updates</h3>
        <p style={{ marginBottom: '1rem', color: '#475569', fontSize: '0.92rem' }}>
          Move patient appointments forward through the consultation workflow:{' '}
          <strong>booked → checked-in → in-consultation → completed</strong>.
        </p>

        <form onSubmit={handleAdvanceStatus} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={appointmentId}
            onChange={(e) => setAppointmentId(e.target.value)}
            placeholder="Enter Appointment ID (_id)"
            required
            style={{
              flex: 1,
              minWidth: '220px',
              padding: '0.55rem 0.75rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
            }}
          />
          <button type="submit" className="btn btn-primary">
            Advance Next Status
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '0.75rem' }}>Doctor Availability</h3>
        {doctors.map((doc) => (
          <div key={doc._id} className="doctor-row">
            <div>
              <strong>{doc.name}</strong> ({doc.specialization}) — ₹
              {doc.consultationFee}
            </div>
            <button
              type="button"
              className={`btn ${doc.isAvailable ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleToggleAvailability(doc._id)}
            >
              {doc.isAvailable ? 'Available (Toggle)' : 'Unavailable (Toggle)'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DoctorPanel;
