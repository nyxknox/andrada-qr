import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import Layout from '../components/Layout';
import { generateCertificate } from '../services/api';

const GenerateCertificate: React.FC = () => {
  const router = useIonRouter();
  const [form, setForm] = useState({
    certificate_title: '', course_program: '',
    certificate_number: `CERT-${Date.now()}`,
    holder_name: '', holder_email: '',
    completion_date: new Date().toISOString().split('T')[0],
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
    if (!form.certificate_title.trim() || !form.holder_name.trim() || !form.certificate_number.trim()) {
      setAlert({ type: 'danger', msg: 'Please fill in all required fields.' }); return;
    }
    setLoading(true);
    try {
      const res = await generateCertificate(form);
      if (res.status === 'success') {
        setAlert({ type: 'success', msg: 'Certificate QR code generated successfully!' });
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

  return (
    <Layout>
      <div className="container-xxl flex-grow-1 container-p-y">

        <div className="row">
          <div className="col-12">
            <div style={{ background: '#1F3BB3', borderRadius: 10, padding: '1.25rem 1.5rem', marginBottom: '1.5rem' }}>
              <h4 style={{ color: '#fff', margin: '0 0 0.25rem', fontSize: '1.1rem' }}>
                <i className="mdi mdi-certificate me-2" />Generate Certificate QR Code
              </h4>
              <p style={{ color: 'rgba(255,255,255,0.75)', margin: 0, fontSize: '0.875rem' }}>
                Create a secure, tamper-proof certificate with QR verification
              </p>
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
          <div className="row mb-3">
            <div className="col-12">
              <div className="card">
                <div className="card-body text-center">
                  <h5 className="mb-3"><i className="mdi mdi-check-circle text-success me-2" />QR Code Generated!</h5>
                  <p className="text-muted mb-3"><code>{qrResult.qr_code}</code></p>
                  {qrResult.qr_image_url && (
                    <img src={qrResult.qr_image_url} alt="QR Code" style={{ maxWidth: 200, border: '2px solid #dee2e6', borderRadius: 10, padding: 12 }} />
                  )}
                  <div className="mt-3 d-flex gap-2 justify-content-center flex-wrap">
                    {qrResult.qr_image_url && (
                      <a href={qrResult.qr_image_url} download className="btn btn-primary btn-sm">
                        <i className="mdi mdi-download me-1" />Download QR
                      </a>
                    )}
                    <button onClick={() => router.push('/qr-records', 'forward')} className="btn btn-outline-secondary btn-sm">
                      <i className="mdi mdi-view-list me-1" />View Records
                    </button>
                    <button onClick={() => { setQrResult(null); setForm({ ...form, holder_name: '', holder_email: '', certificate_title: '', certificate_number: `CERT-${Date.now()}` }); }} className="btn btn-outline-primary btn-sm">
                      <i className="mdi mdi-plus me-1" />Generate Another
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="row">
          <div className="col-12 col-lg-8 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <form onSubmit={handleSubmit}>

                  {/* Certificate Info */}
                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#1F1F1F', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(31,59,179,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="mdi mdi-certificate" style={{ fontSize: '0.875rem', color: '#1F3BB3' }} />
                    </div>
                    Certificate Information
                  </div>

                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                      Certificate Title <span className="text-danger">*</span>
                    </label>
                    <input type="text" className="form-control" placeholder="e.g., Certificate of Completion"
                      value={form.certificate_title} onChange={e => set('certificate_title', e.target.value)} required />
                    <small className="text-muted">The main title of the certificate</small>
                  </div>

                  <div className="row">
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Course / Program</label>
                        <input type="text" className="form-control" placeholder="e.g., Web Development Bootcamp"
                          value={form.course_program} onChange={e => set('course_program', e.target.value)} />
                      </div>
                    </div>
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                          Certificate Number <span className="text-danger">*</span>
                        </label>
                        <input type="text" className="form-control"
                          value={form.certificate_number} onChange={e => set('certificate_number', e.target.value)} required />
                        <small className="text-muted">Unique identifier</small>
                      </div>
                    </div>
                  </div>

                  <hr style={{ margin: '1.25rem 0' }} />

                  {/* Recipient */}
                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#1F1F1F', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(31,59,179,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="mdi mdi-account" style={{ fontSize: '0.875rem', color: '#1F3BB3' }} />
                    </div>
                    Recipient Information
                  </div>

                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                      Recipient Name <span className="text-danger">*</span>
                    </label>
                    <input type="text" className="form-control" placeholder="Full name of recipient"
                      value={form.holder_name} onChange={e => set('holder_name', e.target.value)} required />
                  </div>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Recipient Email</label>
                    <input type="email" className="form-control" placeholder="recipient@email.com"
                      value={form.holder_email} onChange={e => set('holder_email', e.target.value)} />
                    <small className="text-muted">Optional — for notifications and verification</small>
                  </div>

                  <hr style={{ margin: '1.25rem 0' }} />

                  {/* Details */}
                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#1F1F1F', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(31,59,179,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <i className="mdi mdi-calendar" style={{ fontSize: '0.875rem', color: '#1F3BB3' }} />
                    </div>
                    Certificate Details
                  </div>

                  <div className="row">
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Completion Date</label>
                        <input type="date" className="form-control"
                          value={form.completion_date} onChange={e => set('completion_date', e.target.value)} />
                      </div>
                    </div>
                    <div className="col-12 col-md-6">
                      <div className="mb-3">
                        <label style={{ fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>Expiry Date <span className="text-muted">(optional)</span></label>
                        <input type="date" className="form-control"
                          value={form.expiry_date} onChange={e => set('expiry_date', e.target.value)} />
                        <small className="text-muted">Leave empty for no expiration</small>
                      </div>
                    </div>
                  </div>

                  {/* Preview box */}
                  <div style={{ background: '#f8f9fa', borderRadius: 8, padding: '1rem', marginTop: '1.25rem' }}>
                    <h6 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem' }}>
                      <i className="mdi mdi-eye text-info me-2" />QR Code Details
                    </h6>
                    <div className="row">
                      {[['Type','Certificate'],['Encryption','AES-256'],['Verification','DB Verified'],['Tamper Check','Enabled']].map(([l,v],i) => (
                        <div key={i} className="col-6 col-md-3 mb-2">
                          <small className="text-muted d-block">{l}</small>
                          <strong style={{ fontSize: '0.812rem' }}>{v}</strong>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top flex-wrap gap-2">
                    <button type="button" onClick={() => router.push('/dashboard', 'back')} className="btn btn-outline-secondary">
                      <i className="mdi mdi-close me-1" />Cancel
                    </button>
                    <button type="submit" disabled={loading} className="btn btn-primary">
                      {loading ? <><i className="mdi mdi-loading mdi-spin me-1" />Generating…</> : <><i className="mdi mdi-qrcode me-1" />Generate Certificate QR</>}
                    </button>
                  </div>

                </form>
              </div>
            </div>
          </div>

          {/* Help Card */}
          <div className="col-12 col-lg-4 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <h5 className="mb-3" style={{ fontSize: '0.95rem' }}>
                  <i className="mdi mdi-help-circle text-primary me-2" />Need Help?
                </h5>
                {[
                  { icon: 'mdi-check-circle text-success', title: 'Required Fields', desc: 'Certificate title, recipient name, and certificate number are mandatory.' },
                  { icon: 'mdi-shield-check text-primary', title: 'Security',         desc: 'All QR codes are encrypted with AES-256 and verified against the database.' },
                  { icon: 'mdi-qrcode-scan text-info',    title: 'Verification',     desc: 'Recipients can scan the QR code to verify authenticity instantly.' },
                  { icon: 'mdi-download text-warning',    title: 'Download',          desc: 'After generation, you can download the QR code as a PNG image.' },
                ].map((h, i) => (
                  <div key={i} className="mb-3">
                    <h6 style={{ fontSize: '0.812rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                      <i className={`mdi ${h.icon} me-1`} /> {h.title}
                    </h6>
                    <small style={{ fontSize: '0.75rem', color: '#6c7383' }}>{h.desc}</small>
                  </div>
                ))}
                <hr />
                <p className="text-center mb-0" style={{ fontSize: '0.75rem', color: '#aab2bd' }}>
                  <i className="mdi mdi-information-outline me-1" />Fields marked <span className="text-danger">*</span> are required
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default GenerateCertificate;