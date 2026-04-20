import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import Layout from '../components/Layout';
import { generateIdCard } from '../services/api';

const GenerateIdCard: React.FC = () => {
  const router = useIonRouter();
  const [form, setForm] = useState({
    id_type: '', id_number: `ID-${Date.now()}`,
    holder_name: '', holder_email: '',
    organization: '', department: '', position: '',
    valid_from: new Date().toISOString().split('T')[0],
    valid_until: '', expiry_date: '',
  });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert]     = useState<{ type: 'success'|'danger'; msg: string } | null>(null);
  const [qrResult, setQrResult] = useState<{ qr_code: string; qr_image_url?: string } | null>(null);

  useEffect(() => { if (!localStorage.getItem('user')) router.push('/login', 'root'); }, []);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);
    if (!form.id_type || !form.id_number || !form.holder_name || !form.organization) {
      setAlert({ type: 'danger', msg: 'Please fill in all required fields.' }); return;
    }
    setLoading(true);
    try {
      const res = await generateIdCard(form);
      if (res.status === 'success') {
        setAlert({ type: 'success', msg: 'ID Card QR code generated successfully!' });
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

  const S = ({ icon, children }: { icon: string; children: string }) => (
    <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#1F1F1F', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,171,0,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <i className={`mdi ${icon}`} style={{ fontSize: '0.875rem', color: '#e0a800' }} />
      </div>
      {children}
    </div>
  );

  return (
    <Layout>
      <div className="container-xxl flex-grow-1 container-p-y">

        <div className="row">
          <div className="col-12">
            <div style={{ background: '#e0a800', borderRadius: 10, padding: '1.25rem 1.5rem', marginBottom: '1.5rem' }}>
              <h4 style={{ color: '#fff', margin: '0 0 0.25rem', fontSize: '1.1rem' }}>
                <i className="mdi mdi-card-account-details me-2" />Generate ID Card QR Code
              </h4>
              <p style={{ color: 'rgba(255,255,255,0.85)', margin: 0, fontSize: '0.875rem' }}>Create a secure QR-enabled identification card</p>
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
                {qrResult.qr_image_url && <a href={qrResult.qr_image_url} download className="btn btn-warning btn-sm"><i className="mdi mdi-download me-1" />Download QR</a>}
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

                  <S icon="mdi-card">ID Card Information</S>
                  <div className="row">
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>ID Type <span className="text-danger">*</span></label>
                        <select className="form-control" value={form.id_type} onChange={e => set('id_type', e.target.value)} required>
                          <option value="">Select ID type</option>
                          {['employee','student','government'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)} ID</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>ID Number <span className="text-danger">*</span></label>
                        <input type="text" className="form-control"
                          value={form.id_number} onChange={e => set('id_number', e.target.value)} required />
                      </div>
                    </div>
                  </div>

                  <hr style={{ margin: '1.25rem 0' }} />
                  <S icon="mdi-account">ID Holder Information</S>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Full Name <span className="text-danger">*</span></label>
                    <input type="text" className="form-control" placeholder="Full name of ID holder"
                      value={form.holder_name} onChange={e => set('holder_name', e.target.value)} required />
                  </div>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Email Address <span className="text-muted">(optional)</span></label>
                    <input type="email" className="form-control" placeholder="holder@email.com"
                      value={form.holder_email} onChange={e => set('holder_email', e.target.value)} />
                  </div>

                  <hr style={{ margin: '1.25rem 0' }} />
                  <S icon="mdi-office-building">Organization Details</S>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Organization <span className="text-danger">*</span></label>
                    <input type="text" className="form-control" placeholder="e.g., FNHS"
                      value={form.organization} onChange={e => set('organization', e.target.value)} required />
                  </div>
                  <div className="row">
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Department <span className="text-muted">(optional)</span></label>
                        <input type="text" className="form-control" placeholder="e.g., BSIT"
                          value={form.department} onChange={e => set('department', e.target.value)} />
                      </div>
                    </div>
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Position / Role <span className="text-muted">(optional)</span></label>
                        <input type="text" className="form-control" placeholder="e.g., Student Council"
                          value={form.position} onChange={e => set('position', e.target.value)} />
                      </div>
                    </div>
                  </div>

                  <hr style={{ margin: '1.25rem 0' }} />
                  <S icon="mdi-calendar">Validity Period</S>
                  <div className="row">
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Valid From</label>
                        <input type="date" className="form-control"
                          value={form.valid_from} onChange={e => set('valid_from', e.target.value)} />
                      </div>
                    </div>
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Valid Until <span className="text-muted">(optional)</span></label>
                        <input type="date" className="form-control"
                          value={form.valid_until} onChange={e => set('valid_until', e.target.value)} />
                        <small className="text-muted">Leave empty for permanent ID</small>
                      </div>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>QR Expiry Date <span className="text-muted">(optional)</span></label>
                    <input type="date" className="form-control"
                      value={form.expiry_date} onChange={e => set('expiry_date', e.target.value)} />
                    <small className="text-muted">When the QR code itself expires</small>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top flex-wrap gap-2">
                    <button type="button" onClick={() => router.push('/dashboard', 'back')} className="btn btn-outline-secondary">
                      <i className="mdi mdi-close me-1" />Cancel
                    </button>
                    <button type="submit" disabled={loading} className="btn btn-warning">
                      {loading ? <><i className="mdi mdi-loading mdi-spin me-1" />Generating…</> : <><i className="mdi mdi-qrcode me-1" />Generate ID Card QR</>}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <h5 className="mb-3" style={{ fontSize: '0.95rem' }}><i className="mdi mdi-help-circle text-warning me-2" />Need Help?</h5>
                {[
                  { i: 'mdi-check-circle text-success', t: 'Required Fields', d: 'ID type, ID number, holder name, and organization are mandatory.' },
                  { i: 'mdi-shield-check text-primary', t: 'Security',        d: 'All ID cards are encrypted with AES-256 and can be verified instantly.' },
                  { i: 'mdi-qrcode-scan text-info',    t: 'Verification',    d: 'Scan the QR to verify the holder\'s information and validity period.' },
                  { i: 'mdi-clock text-warning',       t: 'Validity Period', d: 'Set valid from/until dates to control the ID card\'s active access period.' },
                ].map((h, i) => (
                  <div key={i} className="mb-3">
                    <h6 style={{ fontSize: '0.812rem', fontWeight: 600, marginBottom: '0.25rem' }}><i className={`mdi ${h.i} me-1`} />{h.t}</h6>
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

export default GenerateIdCard;