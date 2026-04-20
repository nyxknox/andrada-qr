import React, { useEffect, useRef, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import Layout from '../components/Layout';
import { verifyQrCode } from '../services/api';

declare const Html5Qrcode: any;

interface ScanResult {
  status: 'valid'|'invalid'|'tampered'|'expired'|'revoked';
  message: string;
  data?: any;
}

const QrScanner: React.FC = () => {
  const router    = useIonRouter();
  const scannerRef = useRef<any>(null);
  const [result, setResult]   = useState<ScanResult | null>(null);
  const [scanning, setScanning] = useState(false);
  const [camError, setCamError] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('user')) { router.push('/login', 'root'); return; }
    startScanner();
    return () => { scannerRef.current?.stop().catch(() => {}); };
  }, []);

  const startScanner = () => {
    setResult(null);
    setCamError('');
    setScanning(true);

    // Load html5-qrcode from CDN if not already loaded
    if (typeof Html5Qrcode === 'undefined') {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/html5-qrcode';
      script.onload = () => initScanner();
      document.head.appendChild(script);
    } else {
      initScanner();
    }
  };

  const initScanner = () => {
    const qr = new Html5Qrcode('qr-reader');
    scannerRef.current = qr;
    qr.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 220, height: 220 } },
      (decodedText: string) => {
        qr.stop().catch(() => {});
        setScanning(false);
        handleVerify(decodedText);
      },
      () => {}
    ).catch(() => {
      setScanning(false);
      setCamError('Camera access denied. Please allow camera permission and try again.');
    });
  };

  const handleVerify = async (qrData: string) => {
    setVerifying(true);
    try {
      const res = await verifyQrCode(qrData);
      setResult(res);
    } catch {
      setResult({ status: 'invalid', message: 'Unable to verify. Check your connection and try again.' });
    } finally {
      setVerifying(false);
    }
  };

  const scanAgain = () => {
    setResult(null);
    startScanner();
  };

  const ResultDisplay = () => {
    if (!result) return null;
    const r = result;

    const alertMap = {
      valid:    { cls: 'alert-success', icon: 'mdi-check-circle',  title: 'Verified & Authentic' },
      tampered: { cls: 'alert-danger',  icon: 'mdi-alert-circle',  title: 'Security Alert: Tampered QR Code!' },
      expired:  { cls: 'alert-warning', icon: 'mdi-clock-alert',   title: 'QR Code Expired' },
      revoked:  { cls: 'alert-danger',  icon: 'mdi-cancel',        title: 'QR Code Revoked' },
      invalid:  { cls: 'alert-danger',  icon: 'mdi-close-circle',  title: 'Invalid QR Code' },
    };
    const a = alertMap[r.status] || alertMap.invalid;

    let detailRows: React.ReactNode = null;
    if (r.status === 'valid' && r.data) {
      const d = r.data;
      if (d.type === 'certificate') {
        detailRows = <>
          <tr><td className="text-muted" style={{ width: '45%' }}>Holder</td><td><strong>{d.holder_name}</strong></td></tr>
          <tr><td className="text-muted">Title</td><td>{d.certificate_title}</td></tr>
          <tr><td className="text-muted">Cert No.</td><td><code>{d.certificate_number}</code></td></tr>
          <tr><td className="text-muted">Issued</td><td>{d.issued_date}</td></tr>
        </>;
      } else if (d.type === 'ticket') {
        detailRows = <>
          <tr><td className="text-muted" style={{ width: '45%' }}>Event</td><td><strong>{d.event_name}</strong></td></tr>
          <tr><td className="text-muted">Holder</td><td>{d.holder_name}</td></tr>
          <tr><td className="text-muted">Ticket No.</td><td><code>{d.ticket_number}</code></td></tr>
          <tr><td className="text-muted">Date</td><td>{d.event_date}</td></tr>
        </>;
      } else if (d.type === 'id') {
        detailRows = <>
          <tr><td className="text-muted" style={{ width: '45%' }}>Holder</td><td><strong>{d.holder_name}</strong></td></tr>
          <tr><td className="text-muted">ID Type</td><td><span className="badge bg-warning">{d.id_type?.toUpperCase()}</span></td></tr>
          <tr><td className="text-muted">ID No.</td><td><code>{d.id_number}</code></td></tr>
          <tr><td className="text-muted">Organisation</td><td>{d.organization}</td></tr>
        </>;
      }
    }

    return (
      <div className="mt-3" style={{ animation: 'fadeInUp 0.4s ease' }}>
        <div className={`alert ${a.cls}`}>
          <strong><i className={`mdi ${a.icon} me-2`} />{a.title}</strong>
          <p className="mb-0 mt-1" style={{ fontSize: '0.875rem' }}>{r.message}</p>
          {r.status === 'tampered' && (
            <div className="mt-2 p-2" style={{ background: 'rgba(255,255,255,0.25)', borderRadius: 6, fontSize: '0.812rem' }}>
              <i className="mdi mdi-shield-alert me-1" />This QR code has been modified or is counterfeit.
            </div>
          )}
        </div>

        {detailRows && (
          <div className="card">
            <div className="card-body">
              <h6 className="mb-3">
                <i className={`mdi ${r.data?.type === 'certificate' ? 'mdi-certificate text-primary' : r.data?.type === 'ticket' ? 'mdi-ticket text-success' : 'mdi-card-account-details text-warning'} me-2`} />
                Details
                <span className="badge bg-success float-end">Valid</span>
              </h6>
              <table className="table table-borderless table-sm mb-0">{detailRows}</table>
            </div>
          </div>
        )}

        <div className="d-flex gap-2 mt-3 flex-wrap">
          <button className="btn btn-primary" onClick={scanAgain}>
            <i className="mdi mdi-qrcode-scan me-1" />Scan Another
          </button>
          <button onClick={() => router.push('/qr-records', 'forward')} className="btn btn-outline-secondary">
            <i className="mdi mdi-view-list me-1" />View Records
          </button>
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <div className="container-xxl flex-grow-1 container-p-y">

        <div className="row">
          <div className="col-12">
            <div style={{ background: '#28a745', borderRadius: 10, padding: '1.25rem 1.5rem', marginBottom: '1.5rem' }}>
              <h4 style={{ color: '#fff', margin: '0 0 0.25rem', fontSize: '1.1rem' }}>
                <i className="mdi mdi-qrcode-scan me-2" />QR Code Scanner
              </h4>
              <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0, fontSize: '0.875rem' }}>Verify authenticity and view QR details</p>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-12 col-lg-8 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <h5 className="mb-3" style={{ fontSize: '0.95rem' }}>
                  <i className="mdi mdi-camera text-success me-2" />Camera Scanner
                </h5>

                <div className="text-center">
                  <div id="qr-reader" style={{ width: '100%', maxWidth: 480, margin: '0 auto', border: '2px solid #28a745', borderRadius: 12, overflow: 'hidden' }} />
                </div>

                {camError && (
                  <div className="alert alert-warning mt-3">
                    <h6><i className="mdi mdi-alert me-2" />Camera Access Required</h6>
                    <p className="mb-2">{camError}</p>
                    <button className="btn btn-warning btn-sm" onClick={startScanner}>
                      <i className="mdi mdi-refresh me-1" />Try Again
                    </button>
                  </div>
                )}

                {verifying && (
                  <div className="alert alert-info mt-3 d-flex align-items-center gap-2">
                    <i className="mdi mdi-loading mdi-spin" style={{ fontSize: '1.25rem' }} />
                    <div><strong>Verifying QR Code…</strong><br /><small>Please wait</small></div>
                  </div>
                )}

                {!verifying && <ResultDisplay />}

                {scanning && !camError && (
                  <div style={{ background: '#f0fdf4', borderLeft: '3px solid #28a745', borderRadius: 6, padding: '1rem', marginTop: '1.25rem' }}>
                    <h6 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem' }}>
                      <i className="mdi mdi-information-outline text-success me-2" />How to Scan
                    </h6>
                    <div className="row">
                      {[
                        ['1','Allow Camera Access','Grant permission when prompted'],
                        ['2','Position QR Code','Centre it in the scanner frame'],
                        ['3','Auto Detection','System verifies automatically'],
                        ['4','View Results','See verification details below'],
                      ].map(([n, t, s]) => (
                        <div key={n} className="col-12 col-sm-6 mb-2">
                          <div style={{ fontSize: '0.812rem' }}>
                            <i className={`mdi mdi-numeric-${n}-circle text-success me-1`} /><strong>{t}</strong>
                            <small style={{ color: '#6c7383', display: 'block', marginLeft: '1.5rem' }}>{s}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <h5 className="mb-3" style={{ fontSize: '0.95rem' }}>
                  <i className="mdi mdi-shield-check text-success me-2" />Security Features
                </h5>
                {[
                  { icon: 'mdi-lock text-primary',        bg: '#e3f2fd', title: 'Encrypted Data',    desc: 'AES-256 encryption protects QR information' },
                  { icon: 'mdi-shield-alert text-success', bg: '#e8f5e9', title: 'Tamper Detection',  desc: 'Instantly detects modified or fake QR codes' },
                  { icon: 'mdi-database text-warning',     bg: '#fff3e0', title: 'Database Verified', desc: 'Cross-checked against central records' },
                  { icon: 'mdi-clock-check',               bg: '#f3e5f5', title: 'Expiry Check',      desc: 'Validates expiration dates automatically', color: '#7c3aed' },
                ].map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: '1rem' }}>
                    <div style={{ width: 38, height: 38, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: s.bg }}>
                      <i className={`mdi ${s.icon}`} style={{ fontSize: '1.1rem', color: s.color }} />
                    </div>
                    <div>
                      <h6 style={{ fontSize: '0.812rem', fontWeight: 600, margin: '0 0 2px' }}>{s.title}</h6>
                      <small style={{ fontSize: '0.75rem', color: '#6c7383' }}>{s.desc}</small>
                    </div>
                  </div>
                ))}
                <hr />
                <p className="text-center mb-0" style={{ fontSize: '0.75rem', color: '#aab2bd' }}>
                  <i className="mdi mdi-information-outline me-1" />All scans are logged for security
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
};

export default QrScanner;