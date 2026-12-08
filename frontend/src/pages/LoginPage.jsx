import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

function LoginPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const fillDemo = (demoEmail, demoPassword) => {
    setMode('login');
    setError('');
    setSuccessMsg('');
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password, phone }),
        });
        setSuccessMsg('Account created successfully. Sign in to book your visit.');
        setMode('login');
        setPassword('');
      } else {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        login(data.user, data.token);
        if (data.user.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/my-appointments');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-grid">
        <section className="hero-panel">
          <div>
            <span className="hero-badge">MediSlot Multi-Speciality Clinic</span>
            <div className="hero-media">
              <img
                src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=1000"
                alt="MediSlot specialist physician"
                onError={(e) => {
                  e.currentTarget.parentElement.style.display = 'none';
                }}
              />
              <div className="hero-media-caption">
                Trusted Specialists · Instant Slot Confirmation
              </div>
            </div>
            <h1 className="hero-title">
              Book clinic & video consultations without slot clashes.
            </h1>
            <p className="hero-text">
              Real-time doctor availability, transparent consultation fees, and
              live visit tracking for patients and clinicians.
            </p>

            <ul className="feature-list">
              <li>
                <span className="feature-dot" aria-hidden="true" />
                Zero double-booking across 30-minute clinic slots (09:00–12:30)
              </li>
              <li>
                <span className="feature-dot" aria-hidden="true" />
                Automatic 20% discount on video consultations
              </li>
              <li>
                <span className="feature-dot" aria-hidden="true" />
                Instant booking status & asynchronous SMS reminders
              </li>
            </ul>
          </div>

          <div className="demo-box">
            <div className="demo-box-title">Quick Demo Credentials</div>
            <div>
              Patient: <strong>patient@medislot.com</strong> / Patient@123
            </div>
            <div>
              Doctor: <strong>doctor@medislot.com</strong> / Doctor@123
            </div>
            <div className="demo-actions">
              <button
                type="button"
                className="btn-demo"
                onClick={() => fillDemo('patient@medislot.com', 'Patient@123')}
              >
                Use Patient Demo
              </button>
              <button
                type="button"
                className="btn-demo"
                onClick={() => fillDemo('doctor@medislot.com', 'Doctor@123')}
              >
                Use Doctor Demo
              </button>
            </div>
          </div>
        </section>

        <section className="card" style={{ marginBottom: 0 }}>
          <h2 className="card-title">
            {mode === 'login' ? 'Welcome back' : 'Create patient account'}
          </h2>
          <p className="card-description">
            {mode === 'login'
              ? 'Sign in with your patient or doctor account to continue.'
              : 'Register as a new patient to book and manage appointments.'}
          </p>

          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
                setSuccessMsg('');
              }}
            >
              Register
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Aarav Patel"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Mobile Number (10 digits)</label>
                  <input
                    id="phone"
                    type="tel"
                    pattern="\d{10}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="9876543210"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Minimum 6 characters"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.72rem' }}
              disabled={loading}
            >
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                ? 'Sign In to MediSlot'
                : 'Create Patient Account'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;
