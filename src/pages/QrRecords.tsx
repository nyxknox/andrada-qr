import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import Layout from '../components/Layout';
import { getQrRecords, deleteQrRecord } from '../services/api';

interface QrRecord {
  id: number; qr_type: 'certificate'|'ticket'|'id';
  qr_code: string; holder_name: string;
  status: 'active'|'revoked'|'expired';
  scan_count: number; created_at: string;
}

const QrRecords: React.FC = () => {
  const router = useIonRouter();
  const [records, setRecords]   = useState<QrRecord[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filterType, setFilterType]     = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch]             = useState('');
  const [deleteTarget, setDeleteTarget] = useState<QrRecord | null>(null);
  const [deleting, setDeleting]         = useState(false);
  const [alert, setAlert]               = useState<{ type: 'success'|'danger'; msg: string } | null>(null);

  useEffect(() => { if (!localStorage.getItem('user')) router.push('/login', 'root'); }, []);

  const fetchRecords = () => {
    setLoading(true);
    getQrRecords()
      .then(r => { if (r.status === 'success') setRecords(r.data || []); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRecords(); }, []);

  const filtered = records.filter(r => {
    const typeOk   = filterType   === 'all' || r.qr_type === filterType;
    const statusOk = filterStatus === 'all' || r.status  === filterStatus;
    const searchOk = !search || r.holder_name.toLowerCase().includes(search.toLowerCase()) || r.qr_code.toLowerCase().includes(search.toLowerCase());
    return typeOk && statusOk && searchOk;
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteQrRecord(deleteTarget.id);
      if (res.status === 'success') {
        setAlert({ type: 'success', msg: `QR record for "${deleteTarget.holder_name}" deleted.` });
        setRecords(r => r.filter(x => x.id !== deleteTarget.id));
      } else {
        setAlert({ type: 'danger', msg: res.message || 'Delete failed.' });
      }
    } catch {
      setAlert({ type: 'danger', msg: 'Unable to connect.' });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const fmt = (dt: string) => new Date(dt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

  const typeBadge = (t: string) => {
    const map: Record<string, { cls: string; icon: string; label: string }> = {
      certificate: { cls: 'badge-opacity-primary', icon: 'mdi-certificate',          label: 'Certificate' },
      ticket:      { cls: 'badge-opacity-success',  icon: 'mdi-ticket',              label: 'Ticket' },
      id:          { cls: 'badge-opacity-warning',  icon: 'mdi-card-account-details', label: 'ID Card' },
    };
    const m = map[t] || map.certificate;
    return <span className={`badge ${m.cls}`}><i className={`mdi ${m.icon} me-1`} />{m.label}</span>;
  };

  const counts = {
    total: records.length,
    cert:   records.filter(r => r.qr_type === 'certificate').length,
    ticket: records.filter(r => r.qr_type === 'ticket').length,
    id:     records.filter(r => r.qr_type === 'id').length,
  };

  return (
    <Layout>
      <div className="container-xxl flex-grow-1 container-p-y">

        {/* Header */}
        <div className="row">
          <div className="col-12">
            <div style={{ background: '#1F3BB3', borderRadius: 10, padding: '1.25rem 1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h4 style={{ color: '#fff', margin: '0 0 0.25rem', fontSize: '1.1rem' }}>
                  <i className="mdi mdi-view-list me-2" />All QR Records
                </h4>
                <p style={{ color: 'rgba(255,255,255,0.75)', margin: 0, fontSize: '0.875rem' }}>Manage and view all generated QR codes</p>
              </div>
              {/* Generate dropdown via React state */}
              <div className="dropdown">
                <button className="btn btn-light btn-sm dropdown-toggle" type="button"
                  onClick={e => { e.currentTarget.nextElementSibling?.classList.toggle('show'); }}>
                  <i className="mdi mdi-plus me-1" /> Generate New
                </button>
                <ul className="dropdown-menu dropdown-menu-end">
                  {[
                    { path: '/generate-certificate', icon: 'mdi-certificate text-primary',          label: 'Certificate' },
                    { path: '/generate-ticket',      icon: 'mdi-ticket text-success',              label: 'Ticket' },
                    { path: '/generate-id',          icon: 'mdi-card-account-details text-warning', label: 'ID Card' },
                  ].map(item => (
                    <li key={item.path}>
                      <button className="dropdown-item" onClick={() => router.push(item.path, 'forward')}
                        style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}>
                        <i className={`mdi ${item.icon} me-2`} />{item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {alert && (
          <div className={`alert alert-${alert.type} alert-dismissible fade show`} style={{ borderRadius: 6, border: 'none', fontSize: '0.812rem' }}>
            <i className={`mdi ${alert.type === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle'} me-2`} />{alert.msg}
            <button type="button" className="btn-close" onClick={() => setAlert(null)} />
          </div>
        )}

        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-body">

                {/* Stats */}
                <div className="row mb-3">
                  {[
                    { label: 'Total QR Codes', val: counts.total,  bg: '#e3f2fd', cls: 'text-primary' },
                    { label: 'Certificates',   val: counts.cert,   bg: '#f3e5f5', cls: '', color: '#7c3aed' },
                    { label: 'Tickets',        val: counts.ticket, bg: '#e8f5e9', cls: 'text-success' },
                    { label: 'ID Cards',       val: counts.id,     bg: '#fff3e0', cls: 'text-warning' },
                  ].map((s, i) => (
                    <div key={i} className="col-6 col-md-3">
                      <div style={{ background: s.bg, borderRadius: 8, padding: '0.75rem 1rem', textAlign: 'center', marginBottom: '0.75rem' }}>
                        <h5 className={s.cls} style={{ margin: '0 0 2px', fontSize: '1.25rem', fontWeight: 700, color: s.color }}>{s.val}</h5>
                        <small style={{ fontSize: '0.75rem', color: '#6c7383' }}>{s.label}</small>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Filters */}
                <div style={{ background: '#f8f9fa', borderRadius: 8, padding: '1rem', marginBottom: '1.25rem' }}>
                  <div className="row g-2 align-items-end">
                    <div className="col-12 col-sm-6 col-md-3">
                      <label style={{ fontSize: '0.775rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Filter by Type</label>
                      <select className="form-select form-select-sm" value={filterType} onChange={e => setFilterType(e.target.value)}>
                        <option value="all">All Types</option>
                        <option value="certificate">Certificates</option>
                        <option value="ticket">Tickets</option>
                        <option value="id">ID Cards</option>
                      </select>
                    </div>
                    <div className="col-12 col-sm-6 col-md-3">
                      <label style={{ fontSize: '0.775rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Filter by Status</label>
                      <select className="form-select form-select-sm" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="revoked">Revoked</option>
                        <option value="expired">Expired</option>
                      </select>
                    </div>
                    <div className="col-12 col-md-4">
                      <label style={{ fontSize: '0.775rem', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Search</label>
                      <input type="text" className="form-control form-control-sm"
                        placeholder="Search by holder name or QR code…"
                        value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                    <div className="col-12 col-md-2">
                      <button className="btn btn-sm btn-outline-secondary w-100"
                        onClick={() => { setFilterType('all'); setFilterStatus('all'); setSearch(''); }}>
                        <i className="mdi mdi-refresh me-1" />Reset
                      </button>
                    </div>
                  </div>
                </div>

                {/* Table */}
                {loading ? (
                  <div className="text-center py-4"><i className="mdi mdi-loading mdi-spin text-primary" style={{ fontSize: '2rem' }} /></div>
                ) : filtered.length === 0 ? (
                  <div className="text-center py-5">
                    <i className="mdi mdi-qrcode" style={{ fontSize: 64, color: '#ccc' }} />
                    <h5 className="mt-3 text-muted">{records.length === 0 ? 'No QR Codes Generated Yet' : 'No records match your filters'}</h5>
                    {records.length === 0 && (
                      <div className="d-flex justify-content-center gap-2 mt-3 flex-wrap">
                        <button onClick={() => router.push('/generate-certificate', 'forward')} className="btn btn-primary btn-sm"><i className="mdi mdi-certificate me-1" />Certificate</button>
                        <button onClick={() => router.push('/generate-ticket', 'forward')} className="btn btn-success btn-sm"><i className="mdi mdi-ticket me-1" />Ticket</button>
                        <button onClick={() => router.push('/generate-id', 'forward')} className="btn btn-warning btn-sm"><i className="mdi mdi-card-account-details me-1" />ID Card</button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead className="table-light">
                        <tr>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Type</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Holder</th>
                          <th className="d-none d-lg-table-cell" style={{ fontSize: '0.775rem', fontWeight: 600 }}>QR Code</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Status</th>
                          <th className="d-none d-md-table-cell" style={{ fontSize: '0.775rem', fontWeight: 600 }}>Scans</th>
                          <th className="d-none d-md-table-cell" style={{ fontSize: '0.775rem', fontWeight: 600 }}>Created</th>
                          <th style={{ fontSize: '0.775rem', fontWeight: 600 }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map(r => (
                          <tr key={r.id}>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>{typeBadge(r.qr_type)}</td>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}><strong>{r.holder_name}</strong></td>
                            <td className="d-none d-lg-table-cell" style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>
                              <code className="text-muted" style={{ fontSize: '0.7rem' }}>{r.qr_code.substring(0, 22)}…</code>
                            </td>
                            <td style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>
                              {r.status === 'active'  && <span className="badge badge-opacity-success">Active</span>}
                              {r.status === 'revoked' && <span className="badge badge-opacity-danger">Revoked</span>}
                              {r.status === 'expired' && <span className="badge badge-opacity-secondary">Expired</span>}
                            </td>
                            <td className="d-none d-md-table-cell" style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>
                              <span className="badge badge-opacity-info">{r.scan_count}</span>
                            </td>
                            <td className="d-none d-md-table-cell" style={{ fontSize: '0.812rem', verticalAlign: 'middle' }}>
                              <small className="text-muted">{fmt(r.created_at)}</small>
                            </td>
                            <td style={{ verticalAlign: 'middle' }}>
                              <button onClick={() => router.push(`/qr-record/${r.id}`, 'forward')}
                                className="btn btn-sm btn-outline-info me-1" title="View">
                                <i className="mdi mdi-eye" />
                              </button>
                              <button onClick={() => setDeleteTarget(r)}
                                className="btn btn-sm btn-outline-danger" title="Delete">
                                <i className="mdi mdi-delete" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Delete Modal */}
        {deleteTarget && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1040 }} onClick={() => setDeleteTarget(null)} />
            <div className="modal show d-block" style={{ zIndex: 1050 }} tabIndex={-1}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                  <div className="modal-header bg-danger text-white">
                    <h5 className="modal-title"><i className="mdi mdi-alert-circle me-2" />Confirm Delete</h5>
                    <button type="button" className="btn-close btn-close-white" onClick={() => setDeleteTarget(null)} />
                  </div>
                  <div className="modal-body">
                    <p className="mb-3">Are you sure you want to delete this QR code?</p>
                    <div style={{ background: '#f8f9fa', borderRadius: 8, padding: '0.75rem 1rem', marginBottom: '1rem' }}>
                      <small className="text-muted">Holder</small>
                      <div className="fw-bold mt-1">{deleteTarget.holder_name}</div>
                    </div>
                    <div className="alert alert-warning mb-0">
                      <i className="mdi mdi-alert me-2" />This action cannot be undone. The QR code and all related data will be permanently deleted.
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
                    <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                      {deleting ? <><i className="mdi mdi-loading mdi-spin me-1" />Deleting…</> : <><i className="mdi mdi-delete me-1" />Delete Permanently</>}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

      </div>
    </Layout>
  );
};

export default QrRecords;