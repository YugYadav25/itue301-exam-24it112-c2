import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointmentId, setAppointmentId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDoctors = async () => {
      try {
        const data = await apiRequest('/doctors');
        if (active) {
          setDoctors(data.doctors || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load doctors.');
        }
      }
    };
    loadDoctors();
    return () => {
      active = false;
    };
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
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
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
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Failed to advance appointment status.');
    }
  };

  const availableCount = doctors.filter((d) => d.isAvailable).length;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            Manage patient consultation progress and specialist availability.
          </p>
        </div>
      </div>

      <div className="clinic-strip">
        <img
          src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=1000"
          alt="Attending clinician"
          className="clinic-strip-thumb"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div>
          <div className="clinic-strip-title">Clinician Operations Console</div>
          <div className="clinic-strip-sub">
            Update patient consultation status and keep live doctor availability synced.
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Specialists</div>
          <div className="stat-value">{doctors.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Available Now</div>
          <div className="stat-value">{availableCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Unavailable</div>
          <div className="stat-value">{doctors.length - availableCount}</div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h2 className="card-title">Appointment Status Updates</h2>
        <p className="card-description">
          Advance an appointment strictly forward through the clinical workflow:
        </p>

        <div className="workflow-steps">
          <span className="workflow-step">booked</span>
          <span className="workflow-arrow">→</span>
          <span className="workflow-step">checked-in</span>
          <span className="workflow-arrow">→</span>
          <span className="workflow-step">in-consultation</span>
          <span className="workflow-arrow">→</span>
          <span className="workflow-step">completed</span>
        </div>

        <form
          onSubmit={handleAdvanceStatus}
          style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}
        >
          <input
            type="text"
            value={appointmentId}
            onChange={(e) => setAppointmentId(e.target.value)}
            placeholder="Paste Appointment MongoDB _id"
            required
            style={{
              flex: 1,
              minWidth: '240px',
              padding: '0.62rem 0.85rem',
              border: '1px solid var(--border-strong)',
              borderRadius: '6px',
              fontSize: '0.94rem',
            }}
          />
          <button type="submit" className="btn btn-primary">
            Advance Next Status
          </button>
        </form>
      </div>

      <div className="card">
        <h2 className="card-title">Specialist Availability</h2>
        <p className="card-description">
          Toggling availability clears the cached doctor list so patients see live updates.
        </p>

        {doctors.map((doc) => (
          <div key={doc._id} className="doctor-row">
            <div>
              <strong>{doc.name}</strong> · {doc.specialization} · ₹
              {doc.consultationFee}
              <span
                className={`availability-pill ${
                  doc.isAvailable ? 'available' : 'unavailable'
                }`}
              >
                {doc.isAvailable ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <button
              type="button"
              className={`btn ${doc.isAvailable ? 'btn-outline' : 'btn-primary'}`}
              onClick={() => handleToggleAvailability(doc._id)}
            >
              {doc.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DoctorPanel;
