import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Siren, MapPin, KeyRound, Star, CheckCircle2, Radio, ArrowUpRight, Phone } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import HsrpPlate from '../components/HsrpPlate';
import StageStepper from '../components/StageStepper';

export default function DashboardPage() {
  const { user, mechanicProfile, refreshSession } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [requests, setRequests] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingDuty, setTogglingDuty] = useState(false);

  const loadAll = async () => {
    try {
      const promises = [apiRequest('/analytics'), apiRequest('/requests')];
      if (user?.role === 'customer') promises.push(apiRequest('/vehicles'));
      const [a, r, v] = await Promise.all(promises);
      setAnalytics(a);
      setRequests(r);
      if (v) setVehicles(v);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleDuty = async () => {
    if (!mechanicProfile) return;
    setTogglingDuty(true);
    try {
      await apiRequest('/mechanics/me', {
        method: 'PUT',
        body: { isOnline: !mechanicProfile.isOnline }
      });
      await refreshSession();
    } finally {
      setTogglingDuty(false);
    }
  };

  const handleClaim = async (id) => {
    await apiRequest(`/requests/${id}/claim`, { method: 'PATCH' });
    loadAll();
  };

  if (loading) return <div className="card">Loading PitStopNow command center...</div>;

  const ov = analytics?.overview || {};
  const activeTicket = requests.find((r) => ['Requested', 'Assigned', 'En Route', 'In Progress'].includes(r.status));
  const openQueue = requests.filter((r) => r.status === 'Requested' && !r.mechanic);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Role Command Banner */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 18 }}>
        <div>
          <span className="badge badge-sos" style={{ marginBottom: 10 }}>
            {user?.role === 'mechanic'
              ? `${mechanicProfile?.workshopName || 'Workshop'} · ${mechanicProfile?.zone || ''}`
              : user?.role === 'admin'
              ? 'Central Dispatch Telemetry'
              : `${vehicles.length} Saved Vehicle${vehicles.length === 1 ? '' : 's'} in Garage`}
          </span>
          <h2 style={{ margin: '0 0 6px', fontSize: 24, letterSpacing: '-0.5px' }}>
            Welcome back, {user?.name}
          </h2>
          <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 14 }}>
            {user?.role === 'customer'
              ? 'Need roadside help? Raise an SOS dispatch with upfront rate cards and 4-digit arrival OTP.'
              : user?.role === 'mechanic'
              ? `Rating: ${mechanicProfile?.ratingAvg || 4.8} ★ · ${mechanicProfile?.jobsCompleted || 0} rescues completed.`
              : `Monitoring ${ov.activeSos || 0} live roadside tickets across ${ov.verifiedMechanics || 0} verified partner workshops.`}
          </p>
        </div>

        {user?.role === 'customer' && (
          <Link to="/dispatch" className="btn btn-primary">
            <Siren size={16} /> Raise Roadside SOS
          </Link>
        )}

        {user?.role === 'mechanic' && mechanicProfile && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className={`badge ${mechanicProfile.isVerified ? 'badge-teal' : 'badge-amber'}`}>
              {mechanicProfile.isVerified ? 'Verified Partner' : 'Awaiting Admin Verification'}
            </span>
            <button
              type="button"
              disabled={togglingDuty}
              onClick={toggleDuty}
              className={`btn ${mechanicProfile.isOnline ? 'btn-teal' : 'btn-secondary'}`}
            >
              <Radio size={15} />
              {mechanicProfile.isOnline ? 'On Duty (Accepting SOS)' : 'Off Duty'}
            </button>
          </div>
        )}

        {user?.role === 'admin' && (
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/dispatch" className="btn btn-primary">Live SOS Queue</Link>
            <Link to="/mechanics" className="btn btn-secondary">Verify Workshops <ArrowUpRight size={15} /></Link>
          </div>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid-4">
        <div className="kpi-card">
          <span className="kpi-label">Active SOS Tickets</span>
          <span className="kpi-value" style={{ color: 'var(--sos)' }}>{ov.activeSos || 0}</span>
          <span className="kpi-sub">{ov.totalTickets || 0} total platform dispatches</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Completed Rescues</span>
          <span className="kpi-value">{ov.completedTickets || 0}</span>
          <span className="kpi-sub">Verified OTP closures</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">{user?.role === 'mechanic' ? 'My Earnings' : 'Gross Rescue Billing'}</span>
          <span className="kpi-value">
            ₹{user?.role === 'mechanic' ? (mechanicProfile?.totalEarnings || 0).toLocaleString() : (ov.grossRevenue || 0).toLocaleString()}
          </span>
          <span className="kpi-sub">Avg ticket: ₹{ov.avgTicketValue || 0}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Verified Workshops</span>
          <span className="kpi-value">{ov.verifiedMechanics || 0}</span>
          <span className="kpi-sub">{ov.registeredVehicles || 0} registered vehicles</span>
        </div>
      </div>

      {/* Customer Active Rescue Spotlight */}
      {user?.role === 'customer' && activeTicket && (
        <div className="card" style={{ borderLeft: '4px solid var(--sos)' }}>
          <div className="card-header">
            <div>
              <span className="badge badge-sos mono">{activeTicket.ticketCode}</span>
              <h3 className="card-title" style={{ marginTop: 8, fontSize: 18 }}>
                Live Rescue: {activeTicket.issueCategory}
              </h3>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                Share Arrival OTP
              </div>
              <div
                className="mono"
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  background: '#121417',
                  color: '#fb923c',
                  padding: '4px 12px',
                  borderRadius: 8,
                  marginTop: 4
                }}
              >
                <KeyRound size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
                {activeTicket.startOtp}
              </div>
            </div>
          </div>

          <StageStepper status={activeTicket.status} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginTop: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <HsrpPlate plateNumber={activeTicket.vehicle?.plateNumber} vehicleType={activeTicket.vehicle?.vehicleType} />
              <span style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
                <MapPin size={14} style={{ verticalAlign: -2 }} /> {activeTicket.locationText}
              </span>
            </div>
            {activeTicket.mechanic ? (
              <div style={{ fontSize: 13.5 }}>
                <strong>{activeTicket.mechanic.workshopName}</strong> ({activeTicket.mechanic.user?.name}) ·{' '}
                <span className="mono"><Phone size={12} /> {activeTicket.mechanic.phone}</span>
              </div>
            ) : (
              <span className="badge badge-amber">Broadcasting to nearby mechanics...</span>
            )}
          </div>
        </div>
      )}

      {/* Mechanic Open SOS Alert Queue */}
      {user?.role === 'mechanic' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Unclaimed Highway & City SOS Queue ({openQueue.length})</h3>
            <Link to="/dispatch" style={{ fontSize: 13, fontWeight: 700, color: 'var(--sos)' }}>
              Open full dispatch board →
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {openQueue.map((req) => (
              <div
                key={req._id}
                style={{
                  padding: 16,
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span className="badge badge-sos mono">{req.ticketCode}</span>
                    <span className="badge badge-amber">{req.urgency}</span>
                    <HsrpPlate plateNumber={req.vehicle?.plateNumber} vehicleType={req.vehicle?.vehicleType} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>
                    {req.issueCategory} — {req.vehicle?.makeModel}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 3 }}>
                    <MapPin size={13} style={{ verticalAlign: -2 }} /> {req.locationText}
                    {req.landmark ? ` (${req.landmark})` : ''}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: 18, fontWeight: 800, color: 'var(--teal)', marginBottom: 6 }}>
                    ₹{req.totalAmount}
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={!mechanicProfile?.isVerified}
                    onClick={() => handleClaim(req._id)}
                  >
                    Accept & Claim SOS
                  </button>
                </div>
              </div>
            ))}
            {!openQueue.length && (
              <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 13.5 }}>
                No unclaimed SOS alerts in the queue right now.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Recent Dispatches */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Roadside Tickets</h3>
          <Link to="/dispatch" style={{ fontSize: 13, fontWeight: 700, color: 'var(--sos)' }}>
            View all tickets →
          </Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Vehicle</th>
                <th>Breakdown Issue</th>
                <th>Location</th>
                <th>Status</th>
                <th>Bill</th>
              </tr>
            </thead>
            <tbody>
              {requests.slice(0, 5).map((r) => (
                <tr key={r._id}>
                  <td className="mono" style={{ fontWeight: 700 }}>{r.ticketCode}</td>
                  <td>
                    <HsrpPlate plateNumber={r.vehicle?.plateNumber} vehicleType={r.vehicle?.vehicleType} />
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 4 }}>{r.vehicle?.makeModel}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.issueCategory}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{r.urgency}</div>
                  </td>
                  <td style={{ fontSize: 13 }}>{r.locationText}</td>
                  <td>
                    <span
                      className={`badge ${
                        r.status === 'Completed'
                          ? 'badge-teal'
                          : r.status === 'Requested'
                          ? 'badge-sos'
                          : 'badge-amber'
                      }`}
                    >
                      {r.status === 'Completed' ? <CheckCircle2 size={12} /> : <Star size={12} />}
                      {r.status}
                    </span>
                  </td>
                  <td className="mono" style={{ fontWeight: 700 }}>₹{r.totalAmount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
