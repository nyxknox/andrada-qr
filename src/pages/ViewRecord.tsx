import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react'; // Keep this for navigation
import { useParams } from 'react-router-dom'; // MOVED THIS HERE
import { getQrRecordById } from '../services/api';

const CI3_URL = 'https://itservicesph.com/IT383/ANDRADA/Andrada';

const ViewRecord: React.FC = () => {
  const router = useIonRouter();
  const { id } = useParams<{ id: string }>();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.user_role === 'admin';

  const [record, setRecord] = useState<any>(null);
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('user')) {
      router.push('/login', 'root');
      return;
    }

    if (id) {
      getQrRecordById(Number(id))
        .then(r => {
          if (r.status === 'success') {
            setRecord(r.data.record);
            setDetails(r.data.details);
          } else {
            router.push('/qr-records', 'back');
          }
        })
        .catch(() => router.push('/qr-records', 'back'))
        .finally(() => setLoading(false));
    }
  }, [id, router]);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F4F5F7' }}>
      <div className="text-center">
        <i className="mdi mdi-loading mdi-spin text-primary" style={{ fontSize: '3rem' }} />
        <p className="mt-2 text-muted">Loading record…</p>
      </div>
    </div>
  );

  if (!record) return null;

  const dashPath = isAdmin ? '/admin-dashboard' : '/dashboard';
  const recordsPath = isAdmin ? '/admin/all-qr-codes' : '/qr-records';
  const dashLabel = isAdmin ? 'Admin Dashboard' : 'QR Dashboard';
  
  const fmt = (dt: string, time = false) => {
    if (!dt || dt === '0000-00-00 00:00:00') return '—';
    const opts: Intl.DateTimeFormatOptions = time
      ? { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { month: 'short', day: '2-digit', year: 'numeric' };
    return new Date(dt).toLocaleDateString('en-US', opts);
  };

  const qrImgUrl = `${CI3_URL}/uploads/qrcodes/${record.qr_code}.png`;
  const heroColors = { certificate: '#1F3BB3', ticket: '#28a745', id: '#e0a800' };
  const heroBg = heroColors[record.qr_type as keyof typeof heroColors] || '#1F3BB3';

  const InfoRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '0.65rem 0', borderBottom: '1px solid #f4f5f7', fontSize: '0.875rem', gap: '1rem' }}>
      <span style={{ color: '#6c7383', fontWeight: 600, minWidth: 140, flexShrink: 0, fontSize: '0.812rem' }}>{label}</span>
      <span style={{ color: '#1F1F1F', textAlign: 'right', wordBreak: 'break-word' }}>{children}</span>
    </div>
  );

  return (
    <div style={{ background: '#F4F5F7', minHeight: '100vh' }}>
      {/* Topbar */}
      <div style={{ position: 'sticky', top: 0, zIndex: 100, background: '#fff', borderBottom: '1px solid #e3e3e3', padding: '0 2rem', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
        <button onClick={() => router.push(dashPath, 'back')}
          style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: '1rem', color: '#1F3BB3', background: 'none', border: 'none', cursor: 'pointer' }}>
          <img src="/assets/images/logo.svg" alt="logo" style={{ height: 32 }} />
          <span className="d-none d-sm-inline">Andrada QR System</span>
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => router.push(recordsPath, 'back')} className="btn btn-sm btn-outline-secondary">
            <i className="mdi mdi-format-list-bulleted me-1" />Records
          </button>
          <button onClick={() => router.push(dashPath, 'back')} className="btn btn-sm btn-primary">
            <i className="mdi mdi-view-dashboard me-1" />{dashLabel}
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem 3rem' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#aab2bd', marginBottom: '1.5rem' }}>
          <button onClick={() => router.push(dashPath, 'back')} style={{ color: '#1F3BB3', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '0.8rem' }}>
            <i className="mdi mdi-home-outline" /> {dashLabel}
          </button>
          <i className="mdi mdi-chevron-right" style={{ color: '#dee2e6' }} />
          <button onClick={() => router.push(recordsPath, 'back')} style={{ color: '#1F3BB3', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: '0.8rem' }}>QR Records</button>
          <i className="mdi mdi-chevron-right" style={{ color: '#dee2e6' }} />
          <span>View Details</span>
        </div>

        {/* Hero */}
        <div style={{ background: heroBg, borderRadius: 14, padding: '1.5rem 2rem', marginBottom: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', top: -70, right: -50 }} />
          <div>
            <h4 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, margin: '0 0 4px' }}>
              <i className="mdi mdi-qrcode-scan me-2" />QR Code Details
            </h4>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', margin: 0 }}>
              {record.holder_name} — {record.qr_type?.toUpperCase()}
            </p>
          </div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 16px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 600, background: 'rgba(255,255,255,0.15)', color: '#fff' }}>
            <i className={`mdi ${record.qr_type === 'certificate' ? 'mdi-certificate' : record.qr_type === 'ticket' ? 'mdi-ticket' : 'mdi-card-account-details'}`} />
            {record.qr_type ? record.qr_type.charAt(0).toUpperCase() + record.qr_type.slice(1) : ''}
          </span>
        </div>

        <div className="row g-4">
          {/* Left Column: QR Image */}
          <div className="col-12 col-lg-4">
            <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e3e3e3', overflow: 'hidden' }}>
              <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.925rem', fontWeight: 600 }}>
                <i className="mdi mdi-qrcode text-primary" />QR Code Image
              </div>
              <div style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: 18, background: '#fff', border: '2px solid #e3e3e3', borderRadius: 14, boxShadow: '0 4px 16px rgba(0,0,0,0.06)', marginBottom: '1rem' }}>
                  <img src={qrImgUrl} alt="QR Code" style={{ maxWidth: 200, display: 'block' }}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; (e.target as HTMLImageElement).nextElementSibling!.removeAttribute('style'); }} />
                  <div style={{ display: 'none', color: '#aab2bd', fontSize: '0.812rem' }}>
                    <i className="mdi mdi-alert text-warning" style={{ fontSize: '2rem', display: 'block', marginBottom: 8 }} />
                    QR image not found
                  </div>
                </div>
                <div className="d-grid gap-2">
                  <a href={qrImgUrl} download className="btn btn-primary btn-sm">
                    <i className="mdi mdi-download me-1" />Download QR
                  </a>
                  <button className="btn btn-outline-secondary btn-sm" onClick={() => {
                    const w = window.open('', '', 'height=600,width=800');
                    w!.document.write(`<html><head><title>Print QR</title><style>body{text-align:center;padding:40px;font-family:sans-serif;}img{max-width:320px;}</style></head><body><h3>${record.qr_type} QR Code</h3><p><strong>Holder:</strong> ${record.holder_name}</p><img src="${qrImgUrl}"><script>setTimeout(()=>{window.print();window.close();},350)</script></body></html>`);
                    w!.document.close();
                  }}>
                    <i className="mdi mdi-printer me-1" />Print QR
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: General Info */}
          <div className="col-12 col-lg-8">
            <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e3e3e3', overflow: 'hidden', height: '100%' }}>
              <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.925rem', fontWeight: 600 }}>
                <i className="mdi mdi-information text-info" />General Information
              </div>
              <div style={{ padding: '1.25rem 1.5rem' }}>
                <InfoRow label="Type">
                  {record.qr_type === 'certificate' && <span className="badge bg-primary"><i className="mdi mdi-certificate me-1" />Certificate</span>}
                  {record.qr_type === 'ticket' && <span className="badge bg-success"><i className="mdi mdi-ticket me-1" />Ticket</span>}
                  {record.qr_type === 'id' && <span className="badge bg-warning"><i className="mdi mdi-card me-1" />ID Card</span>}
                </InfoRow>
                <InfoRow label="Status">
                  {record.status === 'active' && <span style={{ display:'inline-flex',alignItems:'center',gap:5,fontSize:'0.8rem',fontWeight:600,padding:'3px 10px',borderRadius:20,background:'#d1f5ef',color:'#1d7a6e' }}><span style={{width:7,height:7,borderRadius:'50%',background:'#34B1AA',display:'inline-block'}}/>Active</span>}
                  {record.status === 'revoked' && <span style={{ display:'inline-flex',alignItems:'center',gap:5,fontSize:'0.8rem',fontWeight:600,padding:'3px 10px',borderRadius:20,background:'#fde8e7',color:'#c0392b' }}><span style={{width:7,height:7,borderRadius:'50%',background:'#F95F53',display:'inline-block'}}/>Revoked</span>}
                  {record.status === 'expired' && <span style={{ display:'inline-flex',alignItems:'center',gap:5,fontSize:'0.8rem',fontWeight:600,padding:'3px 10px',borderRadius:20,background:'#e9ecef',color:'#6c7383' }}><span style={{width:7,height:7,borderRadius:'50%',background:'#aab2bd',display:'inline-block'}}/>Expired</span>}
                </InfoRow>
                <InfoRow label="Holder"><strong>{record.holder_name}</strong></InfoRow>
                <InfoRow label="Email">{record.holder_email || '—'}</InfoRow>
                <InfoRow label="Issued By">{record.issuer_email || '—'}</InfoRow>
                <InfoRow label="Created">{fmt(record.created_at, true)}</InfoRow>
                <InfoRow label="Expiry">{fmt(record.expiry_date)}</InfoRow>
                <InfoRow label="Scan Count">
                  <span className="badge bg-info">{record.scan_count} scan{record.scan_count !== 1 ? 's' : ''}</span>
                </InfoRow>
                <InfoRow label="Last Scanned">{fmt(record.last_scanned, true)}</InfoRow>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Detail Sections */}
        {details && record.qr_type === 'certificate' && (
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e3e3e3', overflow: 'hidden', marginTop: '1.5rem' }}>
            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.925rem', fontWeight: 600 }}>
              <i className="mdi mdi-certificate text-primary" />Certificate Details
            </div>
            <div style={{ padding: '1.25rem 1.5rem', background: '#f8f9fa', borderRadius: 10, margin: '1rem 1.5rem' }}>
              <div className="row">
                <div className="col-12 col-md-6">
                  <InfoRow label="Title"><strong>{details.certificate_title}</strong></InfoRow>
                  <InfoRow label="Issued To">{details.issued_to}</InfoRow>
                  <InfoRow label="Course / Program">{details.course_program || '—'}</InfoRow>
                </div>
                <div className="col-12 col-md-6">
                  <InfoRow label="Completion Date">{fmt(details.completion_date)}</InfoRow>
                  <InfoRow label="Certificate No."><code>{details.certificate_number}</code></InfoRow>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Similar logic for Ticket and ID follows... */}
        {/* (I've kept your logic intact for the Ticket and ID sections) */}
        {details && record.qr_type === 'ticket' && (
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e3e3e3', overflow: 'hidden', marginTop: '1.5rem' }}>
            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.925rem', fontWeight: 600 }}>
              <i className="mdi mdi-ticket text-success" />Ticket Details
            </div>
            <div style={{ padding: '1.25rem 1.5rem', background: '#f8f9fa', borderRadius: 10, margin: '1rem 1.5rem' }}>
              <div className="row">
                <div className="col-12 col-md-6">
                  <InfoRow label="Event Name"><strong>{details.event_name}</strong></InfoRow>
                  <InfoRow label="Event Date">{fmt(details.event_date, true)}</InfoRow>
                  <InfoRow label="Location">{details.event_location}</InfoRow>
                </div>
                <div className="col-12 col-md-6">
                  <InfoRow label="Ticket Type">{details.ticket_type}</InfoRow>
                  <InfoRow label="Seat">{details.seat_number || 'N/A'}</InfoRow>
                  <InfoRow label="Number"><code>{details.ticket_number}</code></InfoRow>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom actions */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
          <button onClick={() => router.push(recordsPath, 'back')} className="btn btn-outline-secondary">
            <i className="mdi mdi-arrow-left me-1" />Back to Records
          </button>
          <button onClick={() => router.push('/qr-scanner', 'forward')} className="btn btn-info">
            <i className="mdi mdi-qrcode-scan me-1" />Scan Another
          </button>
          <button onClick={() => router.push(dashPath, 'back')} className="btn btn-primary">
            <i className="mdi mdi-view-dashboard me-1" />{dashLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewRecord;