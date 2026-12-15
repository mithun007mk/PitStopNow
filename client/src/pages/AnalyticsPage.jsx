import { useEffect, useState } from 'react';
import { Download, Trophy, Star } from 'lucide-react';
import { apiRequest, downloadCSV } from '../services/api';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    apiRequest('/analytics').then(setData);
  }, []);

  if (!data) return <div className="card">Computing live roadside telemetry...</div>;

  const { overview, byIssue, byVehicleType, topMechanics } = data;
  const maxIssue = Math.max(...byIssue.map((i) => i.count), 1);
  const maxVeh = Math.max(...byVehicleType.map((v) => v.count), 1);

  const exportCsv = () => {
    downloadCSV(
      'pitstopnow-ops-report.csv',
      ['Breakdown Category', 'Ticket Count', 'Total Billing (INR)'],
      byIssue.map((i) => [i._id, i.count, i.revenue])
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22 }}>Fleet & Breakdown Telemetry</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--ink-muted)' }}>
            Live MongoDB aggregation across breakdown categories, vehicle tiers, and workshop SLAs.
          </p>
        </div>
        <button className="btn btn-primary" onClick={exportCsv}>
          <Download size={15} /> Export Ops Report (CSV)
        </button>
      </div>

      <div className="grid-4">
        <div className="kpi-card">
          <span className="kpi-label">Total Dispatches</span>
          <span className="kpi-value">{overview.totalTickets}</span>
          <span className="kpi-sub">{overview.activeSos} active right now</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Completed Rescues</span>
          <span className="kpi-value">{overview.completedTickets}</span>
          <span className="kpi-sub">OTP-verified completions</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Gross Rescue Revenue</span>
          <span className="kpi-value">₹{overview.grossRevenue.toLocaleString()}</span>
          <span className="kpi-sub">Avg invoice: ₹{overview.avgTicketValue}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Verified Workshops</span>
          <span className="kpi-value">{overview.verifiedMechanics}</span>
          <span className="kpi-sub">{overview.registeredVehicles} vehicles onboarded</span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Breakdowns by Issue Category</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {byIssue.map((item) => (
              <div key={item._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 6 }}>
                  <strong>{item._id}</strong>
                  <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                    {item.count} tickets · ₹{item.revenue.toLocaleString()}
                  </span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${Math.round((item.count / maxIssue) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Dispatches by Vehicle Tier</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {byVehicleType.map((v) => (
              <div key={v._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 6 }}>
                  <strong>{v._id}</strong>
                  <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                    {v.count} rescues · ₹{v.revenue.toLocaleString()}
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.round((v.count / maxVeh) * 100)}%`,
                      background: v._id === 'EV' ? '#0f766e' : '#1d4ed8'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Trophy size={17} color="#d97706" /> Top Performing Roadside Workshops
          </h3>
        </div>
        <div className="grid-3">
          {topMechanics.map((m) => (
            <div key={m._id} style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{m.workshopName}</strong>
                <span className="badge badge-amber"><Star size={12} /> {m.ratingAvg}</span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 4 }}>{m.zone}</div>
              <div className="mono" style={{ marginTop: 10, fontSize: 18, fontWeight: 800, color: 'var(--teal)' }}>
                {m.jobsCompleted} Rescues · ₹{m.totalEarnings.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
