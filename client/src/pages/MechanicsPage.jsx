import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Star, MapPin, Phone, Save } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function MechanicsPage() {
  const { user, refreshSession } = useAuth();
  const [mechanics, setMechanics] = useState([]);
  const [myWorkshop, setMyWorkshop] = useState(null);
  const [savedMsg, setSavedMsg] = useState('');

  const load = async () => {
    const list = await apiRequest('/mechanics');
    setMechanics(list);
    if (user?.role === 'mechanic') {
      const mine = await apiRequest('/mechanics/me');
      setMyWorkshop(mine);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleVerify = async (mech) => {
    await apiRequest(`/mechanics/${mech._id}/verify`, {
      method: 'PATCH',
      body: { isVerified: !mech.isVerified }
    });
    load();
  };

  const saveWorkshop = async (e) => {
    e.preventDefault();
    await apiRequest('/mechanics/me', {
      method: 'PUT',
      body: myWorkshop
    });
    await refreshSession();
    setSavedMsg('Workshop settings updated.');
    load();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {user?.role === 'mechanic' && myWorkshop && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>My Workshop Settings</h3>
          {savedMsg && <div className="alert alert-success">{savedMsg}</div>}
          <form onSubmit={saveWorkshop}>
            <div className="grid-3" style={{ gap: 12 }}>
              <div className="field">
                <label>Workshop Name</label>
                <input
                  className="input"
                  value={myWorkshop.workshopName}
                  onChange={(e) => setMyWorkshop({ ...myWorkshop, workshopName: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Highway / City Zone</label>
                <input
                  className="input"
                  value={myWorkshop.zone}
                  onChange={(e) => setMyWorkshop({ ...myWorkshop, zone: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Dispatch Helpline</label>
                <input
                  className="input"
                  value={myWorkshop.phone}
                  onChange={(e) => setMyWorkshop({ ...myWorkshop, phone: e.target.value })}
                />
              </div>
            </div>
            <button className="btn btn-primary btn-sm">
              <Save size={14} /> Save Workshop Profile
            </button>
          </form>
        </div>
      )}

      <div className="grid-2">
        {mechanics.map((m) => (
          <div key={m._id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className={`badge ${m.isOnline ? 'badge-teal' : 'badge-neutral'}`}>
                  {m.isOnline ? '● Online' : 'Offline'}
                </span>
                <span className={`badge ${m.isVerified ? 'badge-blue' : 'badge-amber'}`}>
                  {m.isVerified ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                  {m.isVerified ? 'Verified Partner' : 'Pending Verification'}
                </span>
              </div>

              <h3 style={{ margin: '10px 0 4px', fontSize: 18 }}>{m.workshopName}</h3>
              <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                Lead Technician: <strong>{m.user?.name}</strong> · <Phone size={12} /> {m.phone}
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 4 }}>
                <MapPin size={13} style={{ verticalAlign: -2 }} /> {m.zone}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                {(m.specialties || []).map((sp) => (
                  <span key={sp} className="badge badge-neutral">{sp}</span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 13 }}>
                <strong className="mono" style={{ color: 'var(--amber)' }}>
                  <Star size={13} style={{ verticalAlign: -2 }} /> {m.ratingAvg}
                </strong>{' '}
                ({m.ratingCount}) · <strong className="mono">{m.jobsCompleted}</strong> rescues
              </div>

              {user?.role === 'admin' && (
                <button
                  className={`btn btn-sm ${m.isVerified ? 'btn-danger' : 'btn-teal'}`}
                  onClick={() => toggleVerify(m)}
                >
                  {m.isVerified ? 'Revoke' : 'Approve Workshop'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
