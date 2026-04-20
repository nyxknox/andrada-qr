import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import Layout from '../components/Layout';
import { generateTicket } from '../services/api';

const GenerateTicket: React.FC = () => {
  const router = useIonRouter();
  const [form, setForm] = useState({
    event_name: '', event_date: '', event_location: '',
    holder_name: '', holder_email: '',
    ticket_type: '', seat_number: '',
    ticket_number: `TKT-${Date.now()}`,
    expiry_date: '',
  });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert]     = useState<{ type: 'success'|'danger'; msg: string } | null>(null);
  const [qrResult, setQrResult] = useState<{ qr_code: string; qr_image_url?: string } | null>(null);

  useEffect(() => { if (!localStorage.getItem('user')) router.push('/login', 'root'); }, []);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);
    if (!form.event_name || !form.event_date || !form.event_location || !form.holder_name || !form.ticket_type || !form.ticket_number) {
      setAlert({ type: 'danger', msg: 'Please fill in all required fields.' }); return;
    }
    setLoading(true);
    try {
      const res = await generateTicket(form);
      if (res.status === 'success') {
        setAlert({ type: 'success', msg: 'Ticket QR code generated successfully!' });
        setQrResult(res.data);
      } else {
        setAlert({ type: 'danger', msg: res.message || 'Generation failed.' });
      }
    } catch {
      setAlert({ type: 'danger', msg: 'Unable to connect. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const SectionTitle = ({ icon, children }: { icon: string; children: string }) => (
    <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#1F1F1F', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(40,167,69,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <i className={`mdi ${icon}`} style={{ fontSize: '0.875rem', color: '#28a745' }} />
      </div>
      {children}
    </div>
  );

  return (
    <Layout>
      <div className="container-xxl flex-grow-1 container-p-y">

        <div className="row">
          <div className="col-12">
            <div style={{ background: '#28a745', borderRadius: 10, padding: '1.25rem 1.5rem', marginBottom: '1.5rem' }}>
              <h4 style={{ color: '#fff', margin: '0 0 0.25rem', fontSize: '1.1rem' }}>
                <i className="mdi mdi-ticket me-2" />Generate Event Ticket QR Code
              </h4>
              <p style={{ color: 'rgba(255,255,255,0.75)', margin: 0, fontSize: '0.875rem' }}>Create a secure QR code for event tickets</p>
            </div>
          </div>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type} alert-dismissible fade show`} style={{ borderRadius: 6, border: 'none', fontSize: '0.812rem' }}>
            <i className={`mdi ${alert.type === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle'} me-2`} />{alert.msg}
            <button type="button" className="btn-close" onClick={() => setAlert(null)} />
          </div>
        )}

        {qrResult && (
          <div className="card mb-3">
            <div className="card-body text-center">
              <h5 className="mb-3"><i className="mdi mdi-check-circle text-success me-2" />QR Code Generated!</h5>
              <p className="text-muted"><code>{qrResult.qr_code}</code></p>
              {qrResult.qr_image_url && <img src={qrResult.qr_image_url} alt="QR Code" style={{ maxWidth: 200, border: '2px solid #dee2e6', borderRadius: 10, padding: 12 }} />}
              <div className="mt-3 d-flex gap-2 justify-content-center flex-wrap">
                {qrResult.qr_image_url && <a href={qrResult.qr_image_url} download className="btn btn-success btn-sm"><i className="mdi mdi-download me-1" />Download QR</a>}
                <button onClick={() => router.push('/qr-records', 'forward')} className="btn btn-outline-secondary btn-sm"><i className="mdi mdi-view-list me-1" />View Records</button>
              </div>
            </div>
          </div>
        )}

        <div className="row">
          <div className="col-12 col-lg-8 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <form onSubmit={handleSubmit}>

                  <SectionTitle icon="mdi-calendar">Event Information</SectionTitle>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Event Name <span className="text-danger">*</span></label>
                    <input type="text" className="form-control" placeholder="e.g., Tech Conference 2025"
                      value={form.event_name} onChange={e => set('event_name', e.target.value)} required />
                  </div>
                  <div className="row">
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Event Date <span className="text-danger">*</span></label>
                        <input type="datetime-local" className="form-control"
                          value={form.event_date} onChange={e => set('event_date', e.target.value)} required />
                      </div>
                    </div>
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Event Location <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" placeholder="e.g., Convention Center Hall A"
                          value={form.event_location} onChange={e => set('event_location', e.target.value)} required />
                      </div>
                    </div>
                  </div>

                  <hr style={{ margin: '1.25rem 0' }} />

                  <SectionTitle icon="mdi-account">Ticket Holder Information</SectionTitle>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Holder Name <span className="text-danger">*</span></label>
                    <input type="text" className="form-control" placeholder="Full name of ticket holder"
                      value={form.holder_name} onChange={e => set('holder_name', e.target.value)} required />
                  </div>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Holder Email <span className="text-muted">(optional)</span></label>
                    <input type="email" className="form-control" placeholder="ticketholder@email.com"
                      value={form.holder_email} onChange={e => set('holder_email', e.target.value)} />
                  </div>

                  <hr style={{ margin: '1.25rem 0' }} />

                  <SectionTitle icon="mdi-ticket">Ticket Details</SectionTitle>
                  <div className="row">
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Ticket Type <span className="text-danger">*</span></label>
                        <select className="form-control" value={form.ticket_type} onChange={e => set('ticket_type', e.target.value)} required>
                          <option value="">Select ticket type</option>
                          {['VIP','General Admission','Student','Early Bird','Regular'].map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Seat Number <span className="text-muted">(optional)</span></label>
                        <input type="text" className="form-control" placeholder="e.g., A-12 or General"
                          value={form.seat_number} onChange={e => set('seat_number', e.target.value)} />
                      </div>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Ticket Number <span className="text-danger">*</span></label>
                    <input type="text" className="form-control"
                      value={form.ticket_number} onChange={e => set('ticket_number', e.target.value)} required />
                  </div>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Expiry Date <span className="text-muted">(optional)</span></label>
                    <input type="date" className="form-control"
                      value={form.expiry_date} onChange={e => set('expiry_date', e.target.value)} />
                    <small className="text-muted">Leave empty if ticket doesn't expire</small>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top flex-wrap gap-2">
                    <button type="button" onClick={() => router.push('/dashboard', 'back')} className="btn btn-outline-secondary">
                      <i className="mdi mdi-close me-1" />Cancel
                    </button>
                    <button type="submit" disabled={loading} className="btn btn-success">
                      {loading ? <><i className="mdi mdi-loading mdi-spin me-1" />Generating…</> : <><i className="mdi mdi-qrcode me-1" />Generate Ticket QR</>}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <h5 className="mb-3" style={{ fontSize: '0.95rem' }}><i className="mdi mdi-help-circle text-success me-2" />Need Help?</h5>
                {[
                  { icon: 'mdi-check-circle text-success', t: 'Required Fields', d: 'Event name, date, location, holder name, ticket type, and ticket number are mandatory.' },
                  { icon: 'mdi-shield-check text-primary', t: 'Security',        d: 'All ticket QR codes are encrypted with AES-256 and verified against the database.' },
                  { icon: 'mdi-qrcode-scan text-info',    t: 'Verification',    d: 'Event staff can scan the QR code to verify ticket validity at the entrance.' },
                  { icon: 'mdi-clock text-warning',       t: 'Expiry',          d: 'Set an expiry date to automatically invalidate tickets after the event.' },
                ].map((h, i) => (
                  <div key={i} className="mb-3">
                    <h6 style={{ fontSize: '0.812rem', fontWeight: 600, marginBottom: '0.25rem' }}><i className={`mdi ${h.icon} me-1`} />{h.t}</h6>
                    <small style={{ fontSize: '0.75rem', color: '#6c7383' }}>{h.d}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default GenerateTicket;