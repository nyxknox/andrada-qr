import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import Layout from '../components/Layout';
import { getDashboardStats } from '../services/api';

const CI3_URL = 'https://itservicesph.com/IT383/ANDRADA/Andrada';

interface QrRecord {
  id: number; qr_type: 'certificate'|'ticket'|'id';
  qr_code: string; holder_name: string;
  status: 'active'|'revoked'|'expired';
  scan_count: number; created_at: string;
}
interface DashStats {
  total_certificates: number; total_tickets: number;
  total_ids: number; total_scans: number;
  recent_records: QrRecord[];
}

const Dashboard: React.FC = () => {
  const router = useIonRouter();
  const [stats, setStats]     = useState<DashStats | null>(null);
  const [loading, setLoading] = useState(true);

  // AUTH & REDIRECT LOGIC
  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (!raw) {
      router.push('/login', 'root');
      return;
    }

    const userData = JSON.parse(raw);

    if (userData.user_role === 'admin') {
      router.push('/admin-dashboard', 'root');
      return;
    }

    if (userData.status === 'pending' || (userData.approved !== 1 && userData.approved !== "1" && userData.status !== 'approved')) {
      router.push('/pending-approval', 'root');
    }
  }, [router]);

  // DATA FETCHING
  useEffect(() => {
    getDashboardStats()
      .then(r => { if (r.status === 'success') setStats(r.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const fmt = (dt: string) =>
    new Date(dt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

  const statCards = [
    { label: 'Certificates', value: stats?.total_certificates ?? 0, icon: 'mdi-certificate',         color: 'primary', max: 100, sub: 'Total issued'    },
    { label: 'Tickets',      value: stats?.total_tickets      ?? 0, icon: 'mdi-ticket',               color: 'success', max: 100, sub: 'Total generated' },
    { label: 'ID Cards',     value: stats?.total_ids          ?? 0, icon: 'mdi-card-account-details', color: 'warning', max: 100, sub: 'Total created'   },
    { label: 'Total Scans',  value: stats?.total_scans        ?? 0, icon: 'mdi-qrcode-scan',          color: 'info',    max: 500, sub: 'All time'        },
  ];

  const typeBadge = (t: string) => {
    const map: Record<string,{cls:string;icon:string;label:string}> = {
      certificate: { cls: 'badge-opacity-primary', icon: 'mdi-certificate',          label: 'Certificate' },
      ticket:      { cls: 'badge-opacity-success',  icon: 'mdi-ticket',               label: 'Ticket' },
      id:          { cls: 'badge-opacity-warning',  icon: 'mdi-card-account-details', label: 'ID Card' },
    };
    const m = map[t] || map.certificate;
    return <span className={`badge ${m.cls}`}><i className={`mdi ${m.icon} me-1`}/>{m.label}</span>;
  };

  const statusBadge = (s: string) => {
    if (s === 'active')  return <span className="badge badge-opacity-success">Active</span>;
    if (s === 'revoked') return <span className="badge badge-opacity-danger">Revoked</span>;
    return <span className="badge badge-opacity-secondary">Expired</span>;
  };

  const quickActions = [
    { label: 'Generate Certificate', sub: 'Create QR certificate',  icon: 'mdi-certificate',          color: 'btn-primary',   path: '/generate-certificate' },
    { label: 'Generate Ticket',      sub: 'Create event ticket',     icon: 'mdi-ticket',               color: 'btn-success',   path: '/generate-ticket' },
    { label: 'Generate ID Card',     sub: 'Create ID with QR',       icon: 'mdi-card-account-details', color: 'btn-warning',   path: '/generate-id' },
    { label: 'Scan QR Code',         sub: 'Verify authenticity',     icon: 'mdi-qrcode-scan',          color: 'btn-info',      path: '/qr-scanner' },
    { label: 'View All Records',     sub: 'Browse QR database',      icon: 'mdi-view-list',            color: 'btn-secondary', path: '/qr-records' },
  ];

  return (
    <Layout>
      <div className="container-xxl flex-grow-1 container-p-y">

        <div className="row">
          {statCards.map((s, i) => (
            <div key={i} className="col-6 col-xl-3 grid-margin stretch-card">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <p className="text-muted mb-1" style={{ fontSize: '0.812rem' }}>{s.label}</p>
                      <h2 className="mb-0 fw-bold">{loading ? '—' : s.value}</h2>
                    </div>
                    <div style={{ width: 48, height: 48, borderRadius: 10, background: `rgba(var(--bs-${s.color}-rgb, 31,59,179),0.1)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }} className={`bg-opacity-${s.color}`}>
                      <i className={`mdi ${s.icon} text-${s.color}`} style={{ fontSize: '1.5rem' }} />
                    </div>
                  </div>
                  <div className="progress mb-2" style={{ height: 5 }}>
                    <div className={`progress-bar bg-${s.color}`} style={{ width: `${Math.min((s.value / s.max) * 100, 100)}%`, transition: 'width 1s ease' }} />
                  </div>
                  <small className="text-muted"><i className="mdi mdi-arrow-up text-success" /> {s.sub}</small>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="row">
          <div className="col-12 col-lg-4 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <h4 className="card-title mb-3"><i className="mdi mdi-flash text-warning me-2" />Quick Actions</h4>
                {quickActions.map((a, i) => (
                  <button key={i} onClick={() => router.push(a.path, 'forward')} className={`btn ${a.color} w-100 text-start mb-2`} style={{ borderRadius: 10, padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', border: 'none' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '0.75rem' }}><i className={`mdi ${a.icon}`} /></div>
                    <div><h6 className="mb-0 fw-semibold">{a.label}</h6><small style={{ opacity: 0.8 }}>{a.sub}</small></div>
                    <i className="mdi mdi-chevron-right ms-auto" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-8 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="card-title mb-0"><i className="mdi mdi-clock-outline text-info me-2" />Recent Activity</h4>
                  <button onClick={() => router.push('/qr-records', 'forward')} className="btn btn-sm btn-outline-primary">View All <i className="mdi mdi-arrow-right ms-1" /></button>
                </div>
                {loading ? (
                  <div className="text-center py-4"><i className="mdi mdi-loading mdi-spin text-primary" style={{ fontSize: '2rem' }} /></div>
                ) : (stats?.recent_records?.length ?? 0) > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr><th>Type</th><th>Holder</th><th className="d-none d-lg-table-cell">QR Code</th><th>Status</th><th className="d-none d-md-table-cell">Scans</th><th className="d-none d-md-table-cell">Date</th><th></th></tr>
                      </thead>
                      <tbody>
                        {stats!.recent_records.map(r => (
                          <tr key={r.id}>
                            <td>{typeBadge(r.qr_type)}</td>
                            <td><p className="mb-0 fw-semibold" style={{ fontSize: '0.875rem' }}>{r.holder_name}</p></td>
                            <td className="d-none d-lg-table-cell"><code className="text-muted" style={{ fontSize: '0.7rem' }}>{r.qr_code}</code></td>
                            <td>{statusBadge(r.status)}</td>
                            <td className="d-none d-md-table-cell"><span className="badge badge-opacity-info">{r.scan_count}</span></td>
                            <td className="d-none d-md-table-cell"><small className="text-muted">{fmt(r.created_at)}</small></td>
                            <td><button onClick={() => router.push(`/qr-record/${r.id}`, 'forward')} className="btn btn-sm btn-outline-primary"><i className="mdi mdi-eye" /></button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-5">
                    <i className="mdi mdi-information-outline icon-lg text-muted" style={{ fontSize: '3rem' }} />
                    <h5 className="mt-3 text-muted">No recent activity</h5>
                    <button onClick={() => router.push('/generate-certificate', 'forward')} className="btn btn-primary mt-2">Generate QR Code</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
};

export default Dashboard;