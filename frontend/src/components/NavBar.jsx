import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}
          className="navbar-brand"
        >
          <span className="brand-mark" aria-hidden="true">
            +
          </span>
          <span>MediSlot</span>
        </Link>

        <nav className="navbar-links" aria-label="Main navigation">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Sign In
            </Link>
          )}

          {token && role !== 'doctor' && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Appointment
              </Link>
              <Link to="/my-appointments" className={isActive('/my-appointments')}>
                My Appointments
              </Link>
            </>
          )}

          {token && role === 'doctor' && (
            <Link to="/doctor" className={isActive('/doctor')}>
              Doctor Panel
            </Link>
          )}

          {token && (
            <>
              <div className="navbar-user-chip">
                <span className="user-avatar" aria-hidden="true">
                  {initials}
                </span>
                <span>{user?.name}</span>
                <span className="role-chip">{role}</span>
              </div>
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
