import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import Layout from '../components/Layout';
import { getAdminDashboard, approveUser } from '../services/api';

const CI3_URL = 'https://itservicesph.com/IT383/ANDRADA/Andrada';

interface AdminStats {
  total_users: number;
  pending_users: number;
  total_qr: number;
  total_certs: number;
  total_tickets: number;
  total_ids: number;
  total_scans: number;
  recent_users: any[];
  recent_qr: any[];
  recent_scans: any[];
}

const AdminDashboard: React.FC = () => {
  const router = useIonRouter();
  const user   = JSON.parse(localStorage.getItem('user') || '{}');

  const [stats,   setStats]   = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState<number | null>(null);
  const [alert, setAlert]     = useState<{ type: 'success' | 'danger'; msg: string } | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('user')) { router.push('/login', 'root'); return; }
    if (user.user_role !== 'admin') { router.push('/dashboard', 'root'); return; }
  }, []);

  const fetchStats = () => {
    setLoading(true);
    getAdminDashboard()
      .then(r => { if (r.status === 'success') setStats(r.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchStats(); }, []);

  const handleApprove = async (target_id: number) => {
    setApproving(target_id);
    try {
      const res = await approveUser(target_id);
      if (res.status === 'success') {
        setAlert({ type: 'success', msg: 'User approved successfully.' });
        fetchStats(); // refresh
      } else {
        setAlert({ type: 'danger', msg: res.message || 'Approval failed.' });
      }
    } catch {
      setAlert({ type: 'danger', msg: 'Unable to connect.' });
    } finally {
      setApproving(null);
    }
  };

  const fmt = (dt: string, time = false) => {
    if (!dt || dt === '0000-00-00 00:00:00') return '—';
    const opts: Intl.DateTimeFormatOptions = time
      ? { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { month: 'short', day: '2-digit', year: 'numeric' };
    return new Date(dt).toLocaleDateString('en-US', opts);
  };

  const typeBadge = (t: string) => {
    const map: Record<string, { cls: string; icon: string }> = {
      certificate: { cls: 'badge-opacity-primary', icon: 'mdi-certificate' },
      ticket:      { cls: 'badge-opacity-success',  icon: 'mdi-ticket' },
      id:          { cls: 'badge-opacity-warning',  icon: 'mdi-card-account-details' },
    };
    const m = map[t] || map.certificate;
    return <span className={`badge ${m.cls}`}><i className={`mdi ${m.icon} me-1`} />{t}</span>;
  };

  const scanBadge = (r: string) => {
    const map: Record<string, string> = {
      valid: 'badge-opacity-success', invalid: 'badge-opacity-danger',
      tampered: 'badge-opacity-danger', expired: 'badge-opacity-warning',
      revoked: 'badge-opacity-danger', duplicate: 'badge-opacity-secondary',
    };
    return <span className={`badge ${map[r] || 'badge-opacity-secondary'}`}>{r}</span>;
  };

  return (
    <Layout>
      <div className="container-xxl flex-grow-1 container-p-y">

        {/* Welcome Banner */}
        <div className="row">
          <div className="col-12 grid-margin">
            <div className="card" style={{ background: '#1F3BB3', borderRadius: 10 }}>
              <div className="card-body py-4">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <div>
                    <h4 className="card-title text-white mb-1">
                      <i className="mdi mdi-shield-crown me-2" />Admin Dashboard
                    </h4>
                    <p className="text-white mb-0" style={{ opacity: 0.75 }}>
                      System Administrator — Full Access
                    </p>
                  </div>
                  {stats && stats.pending_users > 0 && (
                    <button onClick={() => router.push('/admin/pending-users', 'forward')}
                      className="btn btn-warning btn-sm" style={{ fontWeight: 600 }}>
                      <i className="mdi mdi-account-clock me-1" />
                      {stats.pending_users} Pending Approval{stats.pending_users > 1 ? 's' : ''}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type} alert-dismissible fade show`}
            style={{ borderRadius: 6, border: 'none', fontSize: '0.812rem' }}>
            <i className={`mdi ${alert.type === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle'} me-2`} />
            {alert.msg}
            <button type="button" className="btn-close" onClick={() => setAlert(null)} />
          </div>
        )}

        {/* ── Stat Cards ── */}
        <div className="row">
          {[
            { label: 'Total Users',   val: stats?.total_users   ?? 0, icon: 'mdi-account-group',       color: 'primary', path: '/admin/all-users' },
            { label: 'Pending',       val: stats?.pending_users ?? 0, icon: 'mdi-account-clock',        color: 'warning', path: '/admin/pending-users' },
            { label: 'Total QR Codes',val: stats?.total_qr      ?? 0, icon: 'mdi-qrcode',              color: 'info',    path: '/admin/all-qr-codes' },
            { label: 'Total Scans',   val: stats?.total_scans   ?? 0, icon: 'mdi-qrcode-scan',          color: 'success', path: null },
          ].map((s, i) => (
            <div key={i} className="col-6 col-xl-3 grid-margin stretch-card">
              <div className="card" style={{ cursor: s.path ? 'pointer' : 'default' }}
                onClick={() => s.path && router.push(s.path, 'forward')}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <p className="text-muted mb-1" style={{ fontSize: '0.812rem' }}>{s.label}</p>
                      <h2 className="mb-0 fw-bold">{loading ? '—' : s.val}</h2>
                    </div>
                    <div className={`bg-opacity-${s.color}`}
                      style={{ width: 48, height: 48, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <i className={`mdi ${s.icon} text-${s.color}`} style={{ fontSize: '1.5rem' }} />
                    </div>
                  </div>
                  <div className="progress mb-2" style={{ height: 5 }}>
                    <div className={`progress-bar bg-${s.color}`} style={{ width: `${Math.min((s.val / Math.max(s.val, 10)) * 100, 100)}%`, transition: 'width 1s ease' }} />
                  </div>
                  <small className="text-muted">
                    {s.path ? <><i className="mdi mdi-arrow-right" /> Click to view</> : <><i className="mdi mdi-clock" /> All time</>}
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── QR Breakdown + Quick Actions ── */}
        <div className="row">
          {/* QR breakdown */}
          <div className="col-12 col-lg-4 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <h4 className="card-title mb-4">
                  <i className="mdi mdi-chart-pie text-primary me-2" />QR Breakdown
                </h4>
                {[
                  { label: 'Certificates', val: stats?.total_certs   ?? 0, icon: 'mdi-certificate',          color: 'primary', bg: 'rgba(31,59,179,0.1)' },
                  { label: 'Tickets',      val: stats?.total_tickets  ?? 0, icon: 'mdi-ticket',              color: 'success', bg: 'rgba(40,167,69,0.1)' },
                  { label: 'ID Cards',     val: stats?.total_ids      ?? 0, icon: 'mdi-card-account-details', color: 'warning', bg: 'rgba(255,171,0,0.1)' },
                ].map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', borderRadius: 8, background: '#f8f9fa', marginBottom: i < 2 ? '0.75rem' : 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <i className={`mdi ${s.icon} text-${s.color}`} style={{ fontSize: '1.2rem' }} />
                      </div>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{s.label}</span>
                    </div>
                    <h4 style={{ margin: 0, fontWeight: 700, fontSize: '1.5rem' }}>{loading ? '—' : s.val}</h4>
                  </div>
                ))}

                <hr />

                <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                  <i className="mdi mdi-flash text-warning me-2" />Quick Actions
                </h5>
                {[
                  { label: 'Pending Approvals', icon: 'mdi-account-clock',  color: 'btn-warning',   path: '/admin/pending-users' },
                  { label: 'All Users',         icon: 'mdi-account-group',  color: 'btn-primary',   path: '/admin/all-users' },
                  { label: 'All QR Codes',      icon: 'mdi-qrcode',        color: 'btn-info',      path: '/admin/all-qr-codes' },
                  { label: 'Activity Logs',     icon: 'mdi-history',       color: 'btn-secondary', path: '/admin/activity-logs' },
                ].map((a, i) => (
                  <button key={i} onClick={() => router.push(a.path, 'forward')}
                    className={`btn ${a.color} w-100 text-start mb-2`}
                    style={{ borderRadius: 8, padding: '0.6rem 1rem', display: 'flex', alignItems: 'center', border: 'none', fontSize: '0.875rem' }}>
                    <i className={`mdi ${a.icon} me-2`} />{a.label}
                    {a.path === '/admin/pending-users' && stats && stats.pending_users > 0 && (
                      <span className="badge bg-dark ms-auto">{stats.pending_users}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Users + Pending */}
          <div className="col-12 col-lg-8 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="card-title mb-0">
                    <i className="mdi mdi-account-clock text-warning me-2" />Pending Approvals
                  </h4>
                  <button onClick={() => router.push('/admin/pending-users', 'forward')}
                    className="btn btn-sm btn-outline-warning">
                    View All <i className="mdi mdi-arrow-right ms-1" />
                  </button>
                </div>

                {loading ? (
                  <div className="text-center py-4">
                    <i className="mdi mdi-loading mdi-spin text-primary" style={{ fontSize: '2rem' }} />
                  </div>
                ) : (stats?.recent_users?.filter(u => !u.approved).length ?? 0) > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Email</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Role</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Registered</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats!.recent_users.filter(u => !u.approved).map((u: any) => (
                          <tr key={u.id}>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#e3f2fd', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  <i className="mdi mdi-account text-primary" />
                                </div>
                                <span style={{ fontWeight: 600 }}>{u.email}</span>
                              </div>
                            </td>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>
                              <span className="badge badge-opacity-secondary">{u.role}</span>
                            </td>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle', color: '#6c7383' }}>
                              {fmt(u.created_at)}
                            </td>
                            <td style={{ verticalAlign: 'middle' }}>
                              <button
                                onClick={() => handleApprove(u.id)}
                                disabled={approving === u.id}
                                className="btn btn-sm btn-success">
                                {approving === u.id
                                  ? <><i className="mdi mdi-loading mdi-spin me-1" />Approving…</>
                                  : <><i className="mdi mdi-check me-1" />Approve</>
                                }
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <i className="mdi mdi-check-circle-outline text-success" style={{ fontSize: '3rem' }} />
                    <h5 className="mt-2 text-muted">No pending approvals</h5>
                    <p className="text-muted" style={{ fontSize: '0.875rem' }}>All users have been reviewed.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Recent QR Codes ── */}
        <div className="row">
          <div className="col-12 grid-margin">
            <div className="card">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="card-title mb-0">
                    <i className="mdi mdi-qrcode text-info me-2" />Recent QR Codes (System-wide)
                  </h4>
                  <button onClick={() => router.push('/admin/all-qr-codes', 'forward')}
                    className="btn btn-sm btn-outline-info">
                    View All <i className="mdi mdi-arrow-right ms-1" />
                  </button>
                </div>

                {loading ? (
                  <div className="text-center py-4">
                    <i className="mdi mdi-loading mdi-spin text-primary" style={{ fontSize: '2rem' }} />
                  </div>
                ) : (stats?.recent_qr?.length ?? 0) > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Type</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Holder</th>
                          <th className="d-none d-lg-table-cell" style={{ fontSize: '0.775rem', fontWeight: 600 }}>QR Code</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Status</th>
                          <th className="d-none d-md-table-cell" style={{ fontSize: '0.775rem', fontWeight: 600 }}>Scans</th>
                          <th className="d-none d-md-table-cell" style={{ fontSize: '0.775rem', fontWeight: 600 }}>Created</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats!.recent_qr.map((r: any) => (
                          <tr key={r.id}>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>{typeBadge(r.qr_type)}</td>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}><strong>{r.holder_name}</strong></td>
                            <td className="d-none d-lg-table-cell" style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>
                              <code className="text-muted" style={{ fontSize: '0.7rem' }}>{r.qr_code.substring(0, 24)}…</code>
                            </td>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>
                              {r.status === 'active'  && <span className="badge badge-opacity-success">Active</span>}
                              {r.status === 'revoked' && <span className="badge badge-opacity-danger">Revoked</span>}
                              {r.status === 'expired' && <span className="badge badge-opacity-secondary">Expired</span>}
                            </td>
                            <td className="d-none d-md-table-cell" style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>
                              <span className="badge badge-opacity-info">{r.scan_count}</span>
                            </td>
                            <td className="d-none d-md-table-cell" style={{ fontSize: '0.812rem', color: '#6c7383', verticalAlign: 'middle' }}>
                              {fmt(r.created_at)}
                            </td>
                            <td style={{ verticalAlign: 'middle' }}>
                              <button onClick={() => router.push(`/qr-record/${r.id}`, 'forward')}
                                className="btn btn-sm btn-outline-info" title="View">
                                <i className="mdi mdi-eye" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <i className="mdi mdi-information-outline text-muted" style={{ fontSize: '3rem' }} />
                    <p className="mt-2 text-muted">No QR codes generated yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Recent Scan Logs ── */}
        <div className="row">
          <div className="col-12 grid-margin">
            <div className="card">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="card-title mb-0">
                    <i className="mdi mdi-history text-success me-2" />Recent Scan Logs
                  </h4>
                  <button onClick={() => router.push('/admin/activity-logs', 'forward')}
                    className="btn btn-sm btn-outline-success">
                    View All <i className="mdi mdi-arrow-right ms-1" />
                  </button>
                </div>

                {loading ? (
                  <div className="text-center py-4">
                    <i className="mdi mdi-loading mdi-spin text-primary" style={{ fontSize: '2rem' }} />
                  </div>
                ) : (stats?.recent_scans?.length ?? 0) > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>QR Code</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Result</th>
                          <th className="d-none d-md-table-cell" style={{ fontSize: '0.775rem', fontWeight: 600 }}>IP Address</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Scanned At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats!.recent_scans.map((s: any) => (
                          <tr key={s.id}>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>
                              <code style={{ fontSize: '0.7rem', color: '#6c7383' }}>{s.qr_code.substring(0, 28)}…</code>
                            </td>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>{scanBadge(s.scan_result)}</td>
                            <td className="d-none d-md-table-cell" style={{ fontSize: '0.812rem', color: '#6c7383', verticalAlign: 'middle' }}>{s.ip_address}</td>
                            <td style={{ fontSize: '0.812rem', color: '#6c7383', verticalAlign: 'middle' }}>{fmt(s.scanned_at, true)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <i className="mdi mdi-qrcode-scan text-muted" style={{ fontSize: '3rem' }} />
                    <p className="mt-2 text-muted">No scans recorded yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── System Features ── */}
        <div className="row">
          <div className="col-12 grid-margin">
            <div className="card">
              <div className="card-body">
                <h4 className="card-title mb-4">
                  <i className="mdi mdi-shield-check text-success me-2" />System Features
                </h4>
                <div className="row">
                  {[
                    { icon: 'mdi-shield-check text-primary', bg: 'rgba(31,59,179,0.1)',  t: 'Tamper Detection',  s: 'Auto-detect modified QR codes' },
                    { icon: 'mdi-lock text-success',          bg: 'rgba(40,167,69,0.1)', t: 'AES-256 Encryption', s: 'Military-grade security' },
                    { icon: 'mdi-database text-warning',      bg: 'rgba(255,171,0,0.1)', t: 'Central Database',  s: 'Verified against records' },
                    { icon: 'mdi-chart-line text-info',       bg: 'rgba(0,188,212,0.1)', t: 'Scan Tracking',    s: 'Monitor verification attempts' },
                  ].map((f, i) => (
                    <div key={i} className="col-6 col-xl-3 mb-3">
                      <div className="text-center p-3">
                        <div style={{ width: 56, height: 56, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem', background: f.bg }}>
                          <i className={`mdi ${f.icon}`} style={{ fontSize: '1.5rem' }} />
                        </div>
                        <h6 className="font-weight-500">{f.t}</h6>
                        <small className="text-muted">{f.s}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </Layout>
  );
};

export default AdminDashboard;