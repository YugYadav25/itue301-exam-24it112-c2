import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;
    const fetchAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/appointments/my', {}, token);
        if (active) {
          setAppointments(data.appointments || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const data = await apiRequest(
        `/appointments/${target._id}/cancel`,
        { method: 'PATCH' },
        token
      );
      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Failed to cancel appointment.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  return (
    <div className="container">
      <h2 style={{ marginBottom: '1rem' }}>My Appointments</h2>

      <div className="card">
        <div className="filters-bar">
          <div className="form-group">
            <label htmlFor="statusFilter">Filter by Status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="booked">booked</option>
              <option value="checked-in">checked-in</option>
              <option value="in-consultation">in-consultation</option>
              <option value="completed">completed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="visitTypeFilter">Filter by Visit Type</label>
            <select
              id="visitTypeFilter"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="in-person">in-person</option>
              <option value="video">video</option>
            </select>
          </div>
        </div>
      </div>

      {loading && <p>Loading your appointments...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="card">
          <p>No appointments found matching the selected filters.</p>
        </div>
      )}

      {!loading && filteredAppointments.length > 0 && (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyAppointmentsPage;
