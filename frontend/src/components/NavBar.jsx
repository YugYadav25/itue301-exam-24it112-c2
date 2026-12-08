import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="navbar-brand">
        MediSlot
      </Link>

      <div className="navbar-links">
        {!token && <Link to="/">Login</Link>}

        {token && role !== 'doctor' && (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
          </>
        )}

        {token && role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}

        {token && (
          <>
            <span className="navbar-user">
              {user?.name} ({role})
            </span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
