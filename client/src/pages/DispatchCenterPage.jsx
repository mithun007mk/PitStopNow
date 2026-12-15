import { useEffect, useState } from 'react';
import {
  Siren,
  MapPin,
  KeyRound,
  Receipt,
  Plus,
  Star,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import HsrpPlate from '../components/HsrpPlate';
import StageStepper from '../components/StageStepper';

export default function DispatchCenterPage() {
  const { user, mechanicProfile } = useAuth();
  const [requests, setRequests] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [rateCard, setRateCard] = useState({});
  const [filter, setFilter] = useState('ALL');
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Customer SOS modal
  const [sosOpen, setSosOpen] = useState(false);
  const [sosForm, setSosForm] = useState({
    vehicleId: '',
    issueCategory: 'Flat Tyre / Puncture',
    urgency: 'Highway SOS',
    locationText: '',
    landmark: '',
    notes: ''
  });

  // Mechanic OTP modal
  const [otpModal, setOtpModal] = useState(null);
  const [otpCode, setOtpCode] = useState('');

  // Mechanic Add Invoice Line-Item modal
  const [invoiceModal, setInvoiceModal] = useState(null);
  const [lineItem, setLineItem] = useState({ label: '', category: 'Spare Part', amount: '' });

  // Customer Pay & Rate modal
  const [rateModal, setRateModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewNote, setReviewNote] = useState('');

  const load = async () => {
    const q = filter !== 'ALL' ? `?status=${encodeURIComponent(filter)}` : '';
    const data = await apiRequest(`/requests${q}`);
    setRequests(data);
  };

  useEffect(() => {
    load();
  }, [filter]);

  useEffect(() => {
    apiRequest('/requests/rate-card').then(setRateCard);
    if (user?.role === 'customer') {
      apiRequest('/vehicles').then((v) => {
        setVehicles(v);
        if (v[0]) setSosForm((prev) => ({ ...prev, vehicleId: v[0]._id }));
      });
    }
  }, []);

  const selectedVehicle = vehicles.find((v) => v._id === sosForm.vehicleId);
  const activeRate = rateCard[sosForm.issueCategory];
  const estimatedFare = activeRate && selectedVehicle
    ? (activeRate[selectedVehicle.vehicleType] || 499) + (sosForm.urgency === 'Highway SOS' ? 100 : 0)
    : 499;

  const submitSos = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    try {
      const created = await apiRequest('/requests', { method: 'POST', body: sosForm });
      setSosOpen(false);
      setSosForm((p) => ({ ...p, locationText: '', landmark: '', notes: '' }));
      setMsg({
        type: 'success',
        text: `SOS Ticket ${created.ticketCode} broadcasted! Arrival OTP: ${created.startOtp}`
      });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const handleClaim = async (id) => {
    setMsg({ type: '', text: '' });
    try {
      await apiRequest(`/requests/${id}/claim`, { method: 'PATCH' });
      setMsg({ type: 'success', text: 'SOS ticket claimed and assigned to your workshop!' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const moveStage = async (id, status, otp) => {
    setMsg({ type: '', text: '' });
    try {
      await apiRequest(`/requests/${id}/stage`, {
        method: 'PATCH',
        body: { status, otp }
      });
      setOtpModal(null);
      setOtpCode('');
      setMsg({ type: 'success', text: `Ticket moved to ${status}.` });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const submitInvoiceItem = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/requests/${invoiceModal._id}/invoice`, {
        method: 'POST',
        body: lineItem
      });
      setInvoiceModal(null);
      setLineItem({ label: '', category: 'Spare Part', amount: '' });
      setMsg({ type: 'success', text: 'Invoice line item added.' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const submitPayAndRate = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/requests/${rateModal._id}/pay-rate`, {
        method: 'POST',
        body: { rating, reviewNote }
      });
      setRateModal(null);
      setReviewNote('');
      setMsg({ type: 'success', text: 'Invoice settled and mechanic rating submitted!' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const filterTabs =
    user?.role === 'mechanic'
      ? [
          ['ALL', 'All My & Open'],
          ['OPEN_QUEUE', 'Open SOS Queue'],
          ['Assigned', 'Assigned'],
          ['En Route', 'En Route'],
          ['In Progress', 'In Progress'],
          ['Completed', 'Completed']
        ]
      : [
          ['ALL', 'All Tickets'],
          ['Requested', 'Requested'],
          ['Assigned', 'Assigned'],
          ['In Progress', 'In Progress'],
          ['Completed', 'Completed']
        ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {msg.text && <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'}`}>{msg.text}</div>}

      {/* Top Action Bar */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: 16 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {filterTabs.map(([val, lbl]) => (
            <button
              key={val}
              className={`btn btn-sm ${filter === val ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(val)}
            >
              {lbl}
            </button>
          ))}
        </div>

        {user?.role === 'customer' && (
          <button className="btn btn-primary" onClick={() => setSosOpen(true)}>
            <Siren size={16} /> Raise New SOS
          </button>
        )}
      </div>

      {/* Tickets List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {requests.map((req) => (
          <div key={req._id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                  <span className="badge badge-sos mono">{req.ticketCode}</span>
                  <span className="badge badge-amber">{req.urgency}</span>
                  <HsrpPlate plateNumber={req.vehicle?.plateNumber} vehicleType={req.vehicle?.vehicleType} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-muted)' }}>
                    {req.vehicle?.makeModel}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 4px', fontSize: 18 }}>{req.issueCategory}</h3>
                <div style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
                  <MapPin size={14} style={{ verticalAlign: -2 }} /> {req.locationText}
                  {req.landmark ? ` · Landmark: ${req.landmark}` : ''}
                </div>
                {req.notes && (
                  <div style={{ fontSize: 13, marginTop: 6, color: '#374151' }}>
                    <strong>Note:</strong> {req.notes}
                  </div>
                )}
              </div>

              <div style={{ textAlign: 'right' }}>
                <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: 'var(--teal)' }}>
                  ₹{req.totalAmount}
                </div>
                <span className={`badge ${req.paymentStatus === 'Paid' ? 'badge-teal' : 'badge-neutral'}`} style={{ marginTop: 4 }}>
                  {req.paymentStatus}
                </span>
                {user?.role === 'customer' && req.status !== 'Completed' && (
                  <div style={{ marginTop: 8 }}>
                    <span className="mono" style={{ fontSize: 13, fontWeight: 800, background: '#121417', color: '#fb923c', padding: '4px 10px', borderRadius: 6 }}>
                      <KeyRound size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                      OTP: {req.startOtp}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <StageStepper status={req.status} />

            {/* Itemized Invoice Breakdown */}
            <div style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)', borderRadius: 10, padding: 14, marginTop: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4, color: 'var(--ink-muted)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Receipt size={14} /> Itemized Rescue Bill
              </div>
              {req.invoiceItems?.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0' }}>
                  <span>
                    {item.label} <span className="badge badge-neutral" style={{ marginLeft: 6 }}>{item.category}</span>
                  </span>
                  <strong className="mono">₹{item.amount}</strong>
                </div>
              ))}
            </div>

            {/* Footer Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                {req.mechanic ? (
                  <>
                    Assigned Workshop: <strong>{req.mechanic.workshopName}</strong> ({req.mechanic.user?.name})
                  </>
                ) : (
                  <>
                    <Clock size={13} style={{ verticalAlign: -2 }} /> Waiting for mechanic claim
                  </>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {/* Mechanic Actions */}
                {user?.role === 'mechanic' && req.status === 'Requested' && (
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={!mechanicProfile?.isVerified}
                    onClick={() => handleClaim(req._id)}
                  >
                    Accept & Claim SOS
                  </button>
                )}

                {(user?.role === 'mechanic' || user?.role === 'admin') && req.status === 'Assigned' && (
                  <button className="btn btn-secondary btn-sm" onClick={() => moveStage(req._id, 'En Route')}>
                    Mark En Route
                  </button>
                )}

                {(user?.role === 'mechanic' || user?.role === 'admin') &&
                  ['Assigned', 'En Route'].includes(req.status) && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setOtpModal(req);
                        setOtpCode('');
                      }}
                    >
                      <KeyRound size={14} /> Verify OTP & Start Repair
                    </button>
                  )}

                {(user?.role === 'mechanic' || user?.role === 'admin') && req.status === 'In Progress' && (
                  <>
                    <button className="btn btn-secondary btn-sm" onClick={() => setInvoiceModal(req)}>
                      <Plus size={14} /> Add Part / Charge
                    </button>
                    <button className="btn btn-teal btn-sm" onClick={() => moveStage(req._id, 'Completed')}>
                      <CheckCircle2 size={14} /> Complete Rescue
                    </button>
                  </>
                )}

                {/* Customer Actions */}
                {user?.role === 'customer' && req.status === 'Completed' && req.paymentStatus === 'Pending' && (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setRateModal(req);
                      setRating(5);
                    }}
                  >
                    <Star size={14} /> Pay ₹{req.totalAmount} & Rate
                  </button>
                )}

                {req.rating && (
                  <span className="badge badge-teal">
                    <Star size={12} /> Rated {req.rating}/5
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {!requests.length && (
          <div className="card" style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 36 }}>
            No roadside breakdown tickets found in this view.
          </div>
        )}
      </div>

      {/* Modal 1: Customer Raise SOS */}
      {sosOpen && (
        <div className="modal-backdrop" onClick={() => setSosOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Raise Emergency Roadside SOS</h3>
            {!vehicles.length ? (
              <p style={{ color: 'var(--danger)' }}>
                Please add at least one vehicle in <strong>My Digital Garage</strong> before raising an SOS.
              </p>
            ) : (
              <form onSubmit={submitSos}>
                <div className="field">
                  <label>Select Vehicle</label>
                  <select
                    className="select"
                    value={sosForm.vehicleId}
                    onChange={(e) => setSosForm({ ...sosForm, vehicleId: e.target.value })}
                  >
                    {vehicles.map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.plateNumber} — {v.makeModel} ({v.vehicleType})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="field">
                    <label>Breakdown Issue</label>
                    <select
                      className="select"
                      value={sosForm.issueCategory}
                      onChange={(e) => setSosForm({ ...sosForm, issueCategory: e.target.value })}
                    >
                      {Object.keys(rateCard).map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label>Priority Tier</label>
                    <select
                      className="select"
                      value={sosForm.urgency}
                      onChange={(e) => setSosForm({ ...sosForm, urgency: e.target.value })}
                    >
                      <option value="Highway SOS">Highway SOS (+₹100 Priority)</option>
                      <option value="Standard">Standard City Dispatch</option>
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label>Exact Highway / Street Location</label>
                  <input
                    className="input"
                    required
                    value={sosForm.locationText}
                    onChange={(e) => setSosForm({ ...sosForm, locationText: e.target.value })}
                    placeholder="e.g. NH-544 Bypass near Toll Plaza"
                  />
                </div>

                <div className="field">
                  <label>Nearest Landmark</label>
                  <input
                    className="input"
                    value={sosForm.landmark}
                    onChange={(e) => setSosForm({ ...sosForm, landmark: e.target.value })}
                    placeholder="e.g. Opposite IndianOil Fuel Station"
                  />
                </div>

                <div className="field">
                  <label>Symptoms / Notes for Mechanic</label>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={sosForm.notes}
                    onChange={(e) => setSosForm({ ...sosForm, notes: e.target.value })}
                    placeholder="e.g. Rear left tyre burst, spare wheel available in boot."
                  />
                </div>

                <div style={{ padding: 12, borderRadius: 8, background: 'var(--sos-soft)', marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--sos-hover)' }}>
                      Upfront Base Dispatch Fare · ETA {activeRate?.eta || '20 mins'}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#7c2d12' }}>Spare parts billed transparently if needed</div>
                  </div>
                  <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: 'var(--sos-hover)' }}>
                    ₹{estimatedFare}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setSosOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Broadcast SOS Now</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal 2: Mechanic Verify Arrival OTP */}
      {otpModal && (
        <div className="modal-backdrop" onClick={() => setOtpModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Verify Motorist Arrival OTP</h3>
            <p style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
              Ask <strong>{otpModal.customer?.name}</strong> for their 4-digit arrival OTP for ticket{' '}
              <span className="mono">{otpModal.ticketCode}</span> to begin work.
            </p>
            <div className="field">
              <label>4-Digit OTP</label>
              <input
                className="input mono"
                maxLength={4}
                style={{ fontSize: 22, letterSpacing: 6, textAlign: 'center', fontWeight: 800 }}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="0000"
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setOtpModal(null)}>Cancel</button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={otpCode.length !== 4}
                onClick={() => moveStage(otpModal._id, 'In Progress', otpCode)}
              >
                Verify & Start Repair
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Mechanic Add Spare Part / Labor */}
      {invoiceModal && (
        <div className="modal-backdrop" onClick={() => setInvoiceModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Add Item to Digital Invoice ({invoiceModal.ticketCode})</h3>
            <form onSubmit={submitInvoiceItem}>
              <div className="field">
                <label>Part or Service Description</label>
                <input
                  className="input"
                  required
                  value={lineItem.label}
                  onChange={(e) => setLineItem({ ...lineItem, label: e.target.value })}
                  placeholder="e.g. Tubeless Valve Stem + Sealant"
                />
              </div>
              <div className="grid-2" style={{ gap: 10 }}>
                <div className="field">
                  <label>Category</label>
                  <select
                    className="select"
                    value={lineItem.category}
                    onChange={(e) => setLineItem({ ...lineItem, category: e.target.value })}
                  >
                    <option value="Spare Part">Spare Part</option>
                    <option value="Labor">Labor</option>
                    <option value="Towing">Towing</option>
                  </select>
                </div>
                <div className="field">
                  <label>Amount (₹)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    required
                    value={lineItem.amount}
                    onChange={(e) => setLineItem({ ...lineItem, amount: e.target.value })}
                    placeholder="250"
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setInvoiceModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add to Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Customer Pay & Rate */}
      {rateModal && (
        <div className="modal-backdrop" onClick={() => setRateModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Settle Invoice & Rate Rescue</h3>
            <p style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
              Total Payable: <strong className="mono">₹{rateModal.totalAmount}</strong> to{' '}
              <strong>{rateModal.mechanic?.workshopName}</strong>
            </p>
            <form onSubmit={submitPayAndRate}>
              <div className="field">
                <label>Rate Technician Service (1 to 5 Stars)</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      className={`btn btn-sm ${rating === n ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setRating(n)}
                    >
                      {n} ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>Feedback Note (Optional)</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Share arrival speed and repair quality..."
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setRateModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-teal">Confirm Payment & Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
