import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, Wrench, ShieldCheck, ArrowRight, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('register');
  const [role, setRole] = useState('customer');
  const [hasAdmin, setHasAdmin] = useState(true);
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', adminSetupKey: '',
    plateNumber: '', vehicleType: '4-Wheeler', makeModel: '', workshopName: '', zone: ''
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiRequest('/auth/bootstrap-status').then((res) => {
      setHasAdmin(res.hasAdmin);
      if (!res.hasAdmin) {
        setMode('register');
        setRole('admin');
      } else {
        setMode('login');
      }
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register({ ...form, role });
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-split">
      <section className="auth-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="brand-mark"><Zap size={20} /></div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18 }}>PitStopNow</div>
            <div style={{ fontSize: 11.5, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.6 }}>Live Roadside Rescue</div>
          </div>
        </div>
        <div style={{ maxWidth: 490 }}>
          <span className="badge" style={{ background: 'rgba(234,88,12,0.22)', color: '#fdba74', marginBottom: 18 }}>
            Live GPS + Real-Time Workshop Dispatch
          </span>
          <h1 style={{ fontSize: 40, lineHeight: 1.12, letterSpacing: '-1px', margin: '0 0 18px' }}>
            Live roadside rescue for motorists & verified workshops.
          </h1>
          <p style={{ color: '#9ca3af', fontSize: 15.5, lineHeight: 1.65, margin: 0 }}>
            Zero pre-filled dummy records. Register your live account, add real vehicles, capture GPS coordinates, and dispatch verified mechanics.
          </p>
        </div>
        <div style={{ fontSize: 12.5, color: '#6b7280' }}>MongoDB · Express · React · Node.js</div>
      </section>

      <section className="auth-panel">
        <div className="auth-box">
          <div style={{ display: 'flex', gap: 8, marginBottom: 22 }}>
            <button type="button" className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1 }} onClick={() => setMode('login')}>
              Sign In
            </button>
            <button type="button" className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1 }} onClick={() => setMode('register')}>
              Create Live Account
            </button>
          </div>

          {!hasAdmin && mode === 'register' && (
            <div className="alert alert-success">
              Clean database ready: create your <strong>Ops Admin</strong> account first, then register Mechanics and Motorists.
            </div>
          )}

          <h2 style={{ margin: '0 0 14px', fontSize: 22 }}>{mode === 'login' ? 'Dispatch Sign In' : 'Register Live Account'}</h2>
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="field">
                  <label>Account Role</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                    <button type="button" className={`btn btn-sm ${role === 'customer' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setRole('customer')}>
                      <Car size={14} /> Motorist
                    </button>
                    <button type="button" className={`btn btn-sm ${role === 'mechanic' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setRole('mechanic')}>
                      <Wrench size={14} /> Mechanic
                    </button>
                    <button type="button" className={`btn btn-sm ${role === 'admin' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setRole('admin')}>
                      <ShieldCheck size={14} /> Ops Admin
                    </button>
                  </div>
                </div>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="field">
                    <label>Full Name</label>
                    <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" />
                  </div>
                  <div className="field">
                    <label>Phone Number</label>
                    <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 ..." />
                  </div>
                </div>
                {role === 'customer' && (
                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="field">
                      <label>Plate Number (Optional)</label>
                      <input className="input mono" value={form.plateNumber} onChange={(e) => setForm({ ...form, plateNumber: e.target.value })} placeholder="TN 37 AB 1234" />
                    </div>
                    <div className="field">
                      <label>Make & Model</label>
                      <input className="input" value={form.makeModel} onChange={(e) => setForm({ ...form, makeModel: e.target.value })} placeholder="e.g. Hyundai Creta" />
                    </div>
                  </div>
                )}
                {role === 'mechanic' && (
                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="field">
                      <label>Workshop Name</label>
                      <input className="input" required value={form.workshopName} onChange={(e) => setForm({ ...form, workshopName: e.target.value })} placeholder="Workshop name" />
                    </div>
                    <div className="field">
                      <label>Coverage Zone</label>
                      <input className="input" required value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} placeholder="Highway / City area" />
                    </div>
                  </div>
                )}
                {role === 'admin' && hasAdmin && (
                  <div className="field">
                    <label>Admin Setup Key</label>
                    <input className="input mono" required value={form.adminSetupKey} onChange={(e) => setForm({ ...form, adminSetupKey: e.target.value })} placeholder="PITSTOP-ADMIN-2026" />
                  </div>
                )}
              </>
            )}

            <div className="field">
              <label>Email Address</label>
              <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@domain.com" />
            </div>
            <div className="field">
              <label>Password</label>
              <input className="input" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" />
            </div>
            <button className="btn btn-primary" type="submit" disabled={busy} style={{ width: '100%' }}>
              {busy ? 'Connecting...' : mode === 'login' ? 'Sign In' : 'Create Live Account'} <ArrowRight size={15} />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
