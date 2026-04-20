import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import Layout from '../components/Layout';
import { getProfile } from '../services/api';

const CI3_URL = 'https://itservicesph.com/IT383/ANDRADA/Andrada';

interface ProfileData {
  id: number;
  email: string;
  profile_picture: string;
  created_at: string;
  total_qr: number;
  total_files: number;
}

const Profile: React.FC = () => {
  const router = useIonRouter();
  const user   = JSON.parse(localStorage.getItem('user') || '{}');

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('user')) { router.push('/login', 'root'); return; }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getProfile();
        if (res.status === 'success') setProfile(res.data);
      } catch (err) {
        console.error('Profile error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login', 'root');
  };

  if (loading) {
    return (
      <Layout>
        <div className="container-xxl flex-grow-1 container-p-y d-flex align-items-center justify-content-center" style={{ minHeight: 300 }}>
          <div className="text-center">
            <i className="mdi mdi-loading mdi-spin text-primary" style={{ fontSize: '2rem' }} />
            <p className="mt-2 text-muted" style={{ fontSize: '0.875rem' }}>Loading profile…</p>
          </div>
        </div>
      </Layout>
    );
  }

  const p = profile;
  const profilePic = p?.profile_picture
    ? `${CI3_URL}/uploads/profile/${p.profile_picture}?t=${Date.now()}`
    : '/assets/images/faces/face8.jpg';
  const username     = p?.email ? p.email.split('@')[0] : 'User';
  const memberSince  = p?.created_at
    ? new Date(p.created_at).toLocaleDateString('en-US', { month: 'short',  day: '2-digit', year: 'numeric' })
    : '—';
  const memberSinceFull = p?.created_at
    ? new Date(p.created_at).toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })
    : '—';

  return (
    <Layout>
      <div className="container-xxl flex-grow-1 container-p-y">

        {/* Page Header */}
        <div className="row">
          <div className="col-12">
            <div style={{ background: '#1F3BB3', borderRadius: 10, padding: '1.25rem 1.5rem', marginBottom: '1.5rem' }}>
              <h4 style={{ color: '#fff', margin: '0 0 0.25rem', fontSize: '1.1rem' }}>
                <i className="mdi mdi-account-circle me-2" />My Profile
              </h4>
              <p style={{ color: 'rgba(255,255,255,0.75)', margin: 0, fontSize: '0.875rem' }}>
                Manage your account information and settings
              </p>
            </div>
          </div>
        </div>

        <div className="row">

          {/* ── Left: Account Info Card ── */}
          <div className="col-12 col-lg-4 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>
                  <i className="mdi mdi-account text-primary me-2" />Account Info
                </h5>

                {/* Avatar + name */}
                <div className="text-center mb-3">
                  <img src={profilePic} alt="Profile" className="mb-2"
                    style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: '50%', border: '3px solid #dee2e6' }} />
                  <h5 className="mb-1 fw-bold" style={{ fontSize: '0.95rem' }}>{username}</h5>
                  <span className="badge badge-opacity-success">
                    <i className="mdi mdi-check-circle me-1" />Active
                  </span>
                </div>

                <hr />

                {/* Info rows */}
                <div className="my-2">
                  {[
                    { icon: 'mdi-email text-primary',   label: 'Email',       value: p?.email },
                    { icon: 'mdi-calendar text-warning', label: 'Since',       value: memberSince },
                    { icon: 'mdi-identifier text-info',  label: 'User ID',     value: `#${p?.id}` },
                  ].map((row, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '0.5rem 0', borderBottom: i < 2 ? '1px solid #f0f0f0' : 'none',
                      fontSize: '0.812rem', gap: '0.5rem',
                    }}>
                      <span style={{ color: '#6c7383', flexShrink: 0 }}>
                        <i className={`mdi ${row.icon} me-2`} />{row.label}
                      </span>
                      <span style={{ fontWeight: 600, textAlign: 'right', wordBreak: 'break-word', maxWidth: 180 }}
                        title={row.value}>{row.value}</span>
                    </div>
                  ))}
                </div>

                <hr />

                {/* Action buttons */}
                <button onClick={() => router.push('/edit-profile', 'forward')}
                  className="btn btn-primary btn-sm w-100 mb-2"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <i className="mdi mdi-account-edit" /> Edit Profile
                </button>
                <button onClick={() => router.push('/edit-profile', 'forward')}
                  className="btn btn-outline-warning btn-sm w-100 mb-2"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <i className="mdi mdi-key" /> Change Password
                </button>
                <button onClick={handleLogout}
                  className="btn btn-outline-danger btn-sm w-100"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <i className="mdi mdi-logout" /> Logout
                </button>
              </div>
            </div>
          </div>

          {/* ── Right: Activity Stats ── */}
          <div className="col-12 col-lg-8 grid-margin stretch-card">
            <div className="card">
              <div className="card-body">
                <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>
                  <i className="mdi mdi-chart-bar text-info me-2" />Activity Statistics
                </h5>

                <div className="row">
                  {[
                    {
                      label: 'QR Codes Generated',
                      value: p?.total_qr ?? 0,
                      icon:  'mdi-qrcode text-primary',
                      bg:    'rgba(31,59,179,0.1)',
                      action: () => router.push('/qr-records', 'forward'),
                      actionLabel: 'View Records',
                    },
                    {
                      label: 'Files Uploaded',
                      value: p?.total_files ?? 0,
                      icon:  'mdi-file-multiple text-info',
                      bg:    'rgba(0,188,212,0.1)',
                      action: () => router.push('/files', 'forward'),
                      actionLabel: 'View Files',
                    },
                  ].map((s, i) => (
                    <div key={i} className="col-sm-6 mb-3">
                      <div style={{ padding: '1.25rem', border: '1px solid #f0f0f0', borderRadius: 10 }}>
                        <div className="d-flex align-items-center justify-content-between mb-2">
                          <div style={{ width: 48, height: 48, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <i className={`mdi ${s.icon}`} style={{ fontSize: '1.4rem' }} />
                          </div>
                          <h3 style={{ margin: 0, fontWeight: 700 }}>{s.value}</h3>
                        </div>
                        <p style={{ margin: '0 0 0.75rem', fontSize: '0.812rem', color: '#6c7383' }}>{s.label}</p>
                        <button onClick={s.action}
                          className="btn btn-outline-secondary btn-sm w-100"
                          style={{ fontSize: '0.75rem' }}>
                          {s.actionLabel}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <hr />

                {/* Security boxes */}
                <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>
                  <i className="mdi mdi-shield-check text-success me-2" />Security &amp; Settings
                </h5>
                <div className="row">
                  {[
                    { icon: 'mdi-lock text-primary',         bg: 'rgba(31,59,179,0.1)',  title: 'Password',      sub: 'Protected' },
                    { icon: 'mdi-shield-check text-success', bg: 'rgba(40,167,69,0.1)',  title: 'Account',       sub: 'Secure', cls: 'text-success' },
                    { icon: 'mdi-email text-warning',        bg: 'rgba(255,193,7,0.1)',  title: 'Email',         sub: 'Verified' },
                  ].map((b, i) => (
                    <div key={i} className="col-4">
                      <div style={{ textAlign: 'center', padding: '1rem 0.5rem', border: '1px solid #f0f0f0', borderRadius: 8 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.5rem', background: b.bg }}>
                          <i className={`mdi ${b.icon}`} />
                        </div>
                        <h6 style={{ fontSize: '0.812rem', fontWeight: 600, margin: '0 0 2px' }}>{b.title}</h6>
                        <small className={b.cls} style={{ fontSize: '0.75rem', color: b.cls ? undefined : '#6c7383' }}>{b.sub}</small>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            </div>
          </div>

        </div>

        {/* ── Personal Information ── */}
        <div className="row">
          <div className="col-12 grid-margin">
            <div className="card">
              <div className="card-body">
                <h5 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem' }}>
                  <i className="mdi mdi-information text-primary me-2" />Personal Information
                </h5>
                <div className="row">
                  {[
                    { icon: 'mdi-email',           label: 'Email Address',    value: p?.email },
                    { icon: 'mdi-calendar',        label: 'Member Since',     value: memberSinceFull },
                    { icon: 'mdi-identifier',      label: 'User ID',          value: `#${p?.id}` },
                    { icon: 'mdi-qrcode', label: 'QR Codes Generated',  value: String(p?.total_qr ?? 0) },
                    { icon: 'mdi-file-multiple',   label: 'Files Uploaded',   value: String(p?.total_files ?? 0) },
                    { icon: 'mdi-shield-check',    label: 'Account Status',   value: 'Active' },
                  ].map((f, i) => (
                    <div key={i} className="col-12 col-md-6 mb-3">
                      <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#aab2bd', marginBottom: 4, display: 'block' }}>
                        <i className={`mdi ${f.icon} me-1`} />{f.label}
                      </span>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                        {f.label === 'Account Status'
                          ? <span className="badge badge-opacity-success"><i className="mdi mdi-check-circle me-1" />{f.value}</span>
                          : f.value
                        }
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

export default Profile;