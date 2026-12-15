import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Siren,
  Car,
  Wrench,
  BarChart3,
  LogOut,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Command Overview', icon: LayoutDashboard, roles: ['customer', 'mechanic', 'admin'] },
    { to: '/dispatch', label: user?.role === 'customer' ? 'SOS & My Rescues' : 'Live SOS Dispatch', icon: Siren, roles: ['customer', 'mechanic', 'admin'] },
    { to: '/garage', label: 'My Digital Garage', icon: Car, roles: ['customer'] },
    { to: '/mechanics', label: user?.role === 'mechanic' ? 'My Workshop & Fleet' : 'Partner Workshops', icon: Wrench, roles: ['customer', 'mechanic', 'admin'] },
    { to: '/analytics', label: 'Ops Telemetry & CSV', icon: BarChart3, roles: ['customer', 'mechanic', 'admin'] }
  ].filter((item) => item.roles.includes(user?.role));

  const currentNav = navItems.find((n) => n.to === location.pathname) || navItems[0];
  const initials = (user?.name || 'P')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const roleLabel =
    user?.role === 'admin'
      ? 'Fleet Ops Admin'
      : user?.role === 'mechanic'
      ? 'Workshop Partner'
      : 'Motorist';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-mark">
              <Zap size={19} />
            </div>
            <div>
              <div className="brand-title">PitStopNow</div>
              <div className="brand-sub">24×7 Roadside Ops</div>
            </div>
          </div>

          <nav className="nav-group">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={17} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar" style={{ background: user?.avatarColor || '#ea580c' }}>
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: 11.5, color: '#9ca3af' }}>{roleLabel}</div>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.3px' }}>
              {currentNav?.label || 'PitStopNow'}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
              Real-Time Roadside Rescue & Workshop Dispatch Network
            </div>
          </div>
          <span className="badge badge-sos" style={{ textTransform: 'uppercase' }}>
            {roleLabel}
          </span>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
