import { useEffect, useState } from 'react';
import { Plus, Trash2, Siren, Fuel, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';
import HsrpPlate from '../components/HsrpPlate';

export default function GaragePage() {
  const [vehicles, setVehicles] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    plateNumber: '',
    vehicleType: '4-Wheeler',
    makeModel: '',
    fuelType: 'Petrol',
    year: '2024'
  });
  const [error, setError] = useState('');

  const load = () => apiRequest('/vehicles').then(setVehicles);
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/vehicles', { method: 'POST', body: form });
      setOpen(false);
      setForm({ plateNumber: '', vehicleType: '4-Wheeler', makeModel: '', fuelType: 'Petrol', year: '2024' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    await apiRequest(`/vehicles/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 18 }}>My Registered Vehicles</h3>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--ink-muted)' }}>
            Save your 2-wheelers, cars, and EVs for 1-tap highway SOS dispatch.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={15} /> Add Vehicle
        </button>
      </div>

      <div className="grid-2">
        {vehicles.map((v) => (
          <div key={v._id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <HsrpPlate plateNumber={v.plateNumber} vehicleType={v.vehicleType} />
                <span className={`badge ${v.vehicleType === 'EV' ? 'badge-teal' : 'badge-neutral'}`}>
                  {v.vehicleType}
                </span>
              </div>
              <h3 style={{ margin: '14px 0 6px', fontSize: 18 }}>{v.makeModel}</h3>
              <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--ink-muted)' }}>
                <span><Fuel size={13} style={{ verticalAlign: -2 }} /> {v.fuelType}</span>
                <span><Calendar size={13} style={{ verticalAlign: -2 }} /> Model {v.year}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <Link to="/dispatch" className="btn btn-primary btn-sm">
                <Siren size={14} /> Raise SOS
              </Link>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(v._id)}>
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Add Vehicle to Garage</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleAdd}>
              <div className="field">
                <label>Registration Plate Number</label>
                <input
                  className="input mono"
                  required
                  value={form.plateNumber}
                  onChange={(e) => setForm({ ...form, plateNumber: e.target.value })}
                  placeholder="TN 37 DQ 4821"
                />
              </div>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field">
                  <label>Vehicle Category</label>
                  <select
                    className="select"
                    value={form.vehicleType}
                    onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                  >
                    <option value="4-Wheeler">4-Wheeler</option>
                    <option value="2-Wheeler">2-Wheeler</option>
                    <option value="EV">EV (Electric)</option>
                  </select>
                </div>
                <div className="field">
                  <label>Fuel / Powertrain</label>
                  <select
                    className="select"
                    value={form.fuelType}
                    onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="CNG">CNG</option>
                  </select>
                </div>
              </div>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field">
                  <label>Make & Model</label>
                  <input
                    className="input"
                    required
                    value={form.makeModel}
                    onChange={(e) => setForm({ ...form, makeModel: e.target.value })}
                    placeholder="e.g. Tata Nexon.ev / Creta"
                  />
                </div>
                <div className="field">
                  <label>Year</label>
                  <input
                    className="input"
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
