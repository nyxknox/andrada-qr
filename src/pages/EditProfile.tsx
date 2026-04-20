import React, { useEffect, useRef, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import Layout from '../components/Layout';
import { getProfile, updateProfile } from '../services/api';

const CI3_URL = 'https://itservicesph.com/IT383/ANDRADA/Andrada';
const ALLOWED_TYPES = ['image/jpeg','image/jpg','image/jfif','image/png','image/gif','image/webp','image/bmp'];

const EditProfile: React.FC = () => {
  const router  = useIonRouter();
  const user    = JSON.parse(localStorage.getItem('user') || '{}');
  const fileRef = useRef<HTMLInputElement>(null);

  const [email, setEmail]           = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPw, setShowPw]         = useState(false);
  const [previewSrc, setPreviewSrc] = useState('/assets/images/faces/face8.jpg');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName]     = useState('');
  const [formChanged, setFormChanged] = useState(false);
  const [loadingPage, setLoadingPage] = useState(true);
  const [saving, setSaving]         = useState(false);
  const [alert, setAlert]           = useState<{ type: 'success' | 'danger'; msg: string } | null>(null);
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    if (!localStorage.getItem('user')) { router.push('/login', 'root'); return; }
  }, []);

  // Load current profile
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getProfile();
        if (res.status === 'success') {
          const p = res.data;
          setProfileData(p);
          setEmail(p.email || '');
          if (p.profile_picture) {
            setPreviewSrc(`${CI3_URL}/uploads/profile/${p.profile_picture}?t=${Date.now()}`);
          }
        }
      } catch (err) {
        console.error('EditProfile fetch error:', err);
      } finally {
        setLoadingPage(false);
      }
    };
    fetchData();
  }, []);

  // Warn on unsaved changes (browser native)
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (formChanged) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [formChanged]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5242880) {
      alert(`File must be under 5MB. Yours: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
      e.target.value = ''; return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      alert('Only JPG, PNG, GIF, WEBP, BMP files are allowed.');
      e.target.value = ''; return;
    }
    setSelectedFile(file);
    setFileName(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    setFormChanged(true);
    const reader = new FileReader();
    reader.onload = () => setPreviewSrc(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setAlert({ type: 'danger', msg: 'Email address is required.' }); return; }
    if (newPassword && (newPassword.length < 8 || !/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword))) {
      setAlert({ type: 'danger', msg: 'New password must be at least 8 characters with letters and numbers.' }); return;
    }

    setFormChanged(false);
    setSaving(true);
    setAlert(null);

    try {
      const formData = new FormData();
      formData.append('user_id',      String(user.user_id || 0));
      formData.append('email',        email.trim());
      formData.append('new_password', newPassword);
      if (selectedFile) formData.append('profile_picture', selectedFile);

      const res = await updateProfile(formData);
      if (res.status === 'success') {
        // Sync email in localStorage
        const updated = { ...user, user_email: email.trim() };
        localStorage.setItem('user', JSON.stringify(updated));
        setAlert({ type: 'success', msg: 'Profile updated successfully!' });
        setNewPassword('');
        setSelectedFile(null);
        setFileName('');
      } else {
        setAlert({ type: 'danger', msg: res.message || 'Update failed. Please try again.' });
      }
    } catch {
      setAlert({ type: 'danger', msg: 'Unable to connect. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const memberSince = profileData?.created_at
    ? new Date(profileData.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    : '—';

  if (loadingPage) {
    return (
      <Layout>
        <div className="container-xxl flex-grow-1 container-p-y d-flex align-items-center justify-content-center" style={{ minHeight: 300 }}>
          <div className="text-center">
            <i className="mdi mdi-loading mdi-spin text-primary" style={{ fontSize: '2rem' }} />
            <p className="mt-2 text-muted" style={{ fontSize: '0.875rem' }}>Loading…</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container-xxl flex-grow-1 container-p-y">

        {/* Page Header */}
        <div className="row">
          <div className="col-12">
            <div style={{
              background: '#1F3BB3', borderRadius: 10, padding: '1.25rem 1.5rem', marginBottom: '1.5rem',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8,
            }}>
              <div>
                <h4 style={{ color: '#fff', margin: '0 0 0.25rem', fontSize: '1.1rem' }}>
                  <i className="mdi mdi-account-edit me-2" />Edit Profile
                </h4>
                <p style={{ color: 'rgba(255,255,255,0.75)', margin: 0, fontSize: '0.875rem' }}>
                  Update your account details and profile picture
                </p>
              </div>
              <button
                onClick={() => router.push('/dashboard', 'back')}
                className="btn btn-light btn-sm">
                <i className="mdi mdi-view-dashboard me-1" /> Dashboard
              </button>
            </div>
          </div>
        </div>

        {/* Alert */}
        {alert && (
          <div
            className={`alert alert-${alert.type} alert-dismissible fade show`}
            style={{ borderRadius: 6, border: 'none', fontSize: '0.812rem', padding: '0.75rem 1rem', marginBottom: '1rem' }}>
            <i className={`mdi ${alert.type === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle'} me-2`} />
            {alert.msg}
            <button type="button" className="btn-close" onClick={() => setAlert(null)} />
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row">

            {/* ── Left: Avatar + Account Info ── */}
            <div className="col-12 col-lg-4 grid-margin">

              {/* Profile Picture Card */}
              <div className="card mb-3">
                <div className="card-body text-center">
                  <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1F1F1F', margin: '0 0 1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f0f0f0', textAlign: 'left' }}>
                    Profile Picture
                  </p>

                  {/* Avatar with hover overlay */}
                  <div
                    className="mb-3"
                    style={{ position: 'relative', display: 'inline-block' }}
                    onMouseEnter={e => { const ov = e.currentTarget.querySelector('.av-ov') as HTMLElement; if (ov) ov.style.opacity = '1'; }}
                    onMouseLeave={e => { const ov = e.currentTarget.querySelector('.av-ov') as HTMLElement; if (ov) ov.style.opacity = '0'; }}>
                    <img
                      src={previewSrc}
                      alt="Profile"
                      style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: '50%', border: '3px solid #dee2e6', display: 'block' }}
                    />
                    <label
                      htmlFor="profile_picture_input"
                      className="av-ov"
                      style={{
                        position: 'absolute', inset: 0, borderRadius: '50%',
                        background: 'rgba(0,0,0,0.55)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                        opacity: 0, transition: 'opacity 0.2s', cursor: 'pointer',
                      }}>
                      <i className="mdi mdi-camera" style={{ color: '#fff', fontSize: '1.5rem' }} />
                    </label>
                  </div>

                  <label
                    htmlFor="profile_picture_input"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      background: '#1F3BB3', color: '#fff', border: 'none', borderRadius: 5,
                      padding: '0.45rem 1rem', fontSize: '0.812rem', fontWeight: 600,
                      cursor: 'pointer', marginBottom: '0.5rem',
                    }}>
                    <i className="mdi mdi-upload" /> Choose Photo
                  </label>
                  <input
                    ref={fileRef}
                    id="profile_picture_input"
                    type="file"
                    accept="image/jpeg,image/jpg,image/jfif,image/png,image/gif,image/webp,image/bmp"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />

                  {fileName && (
                    <div className="mt-2">
                      <small className="text-success">
                        <i className="mdi mdi-check-circle me-1" />{fileName}
                      </small>
                    </div>
                  )}
                  <p className="mt-2 mb-0" style={{ fontSize: '0.72rem', color: '#aab2bd' }}>
                    JPG, PNG, GIF, WEBP, BMP &bull; Max 5MB
                  </p>
                </div>
              </div>

              {/* Account Info Card */}
              <div className="card">
                <div className="card-body">
                  <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1F1F1F', margin: '0 0 1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f0f0f0' }}>
                    Account Information
                  </p>

                  {[
                    { bg: '#e3f2fd', icon: 'mdi-identifier text-primary',    label: 'User ID',    value: `#${profileData?.id ?? user.user_id}` },
                    { bg: '#f3e5f5', icon: 'mdi-calendar', iconColor: '#7c3aed', label: 'Member Since', value: memberSince },
                    { bg: '#e8f5e9', icon: 'mdi-check-circle text-success',  label: 'Status',     value: 'Active', valueColor: '#28a745' },
                  ].map((s, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '0.875rem', borderRadius: 8, background: '#f8f9fa',
                      marginBottom: i < 2 ? '0.75rem' : 0,
                    }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: s.bg }}>
                        <i className={`mdi ${s.icon}`} style={{ fontSize: '1.2rem', color: s.iconColor }} />
                      </div>
                      <div>
                        <p style={{ fontSize: '0.75rem', color: '#aab2bd', margin: 0 }}>{s.label}</p>
                        <p style={{ fontSize: '0.875rem', fontWeight: 600, color: s.valueColor || '#1F1F1F', margin: 0 }}>{s.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* ── Right: Edit Form ── */}
            <div className="col-12 col-lg-8 grid-margin">
              <div className="card">
                <div className="card-body">

                  {/* Email */}
                  <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1F1F1F', margin: '0 0 1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f0f0f0' }}>
                    Account Details
                  </p>

                  <div className="mb-3">
                    <label htmlFor="email" style={{ fontSize: '0.812rem', fontWeight: 600, color: '#1F1F1F', marginBottom: '0.35rem', display: 'block' }}>
                      <i className="mdi mdi-email text-primary me-1" />Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setFormChanged(true); }}
                      placeholder="Enter your email"
                      style={{ height: '2.75rem', border: '1px solid #dee2e6', borderRadius: 4, fontSize: '0.875rem', padding: '0 1rem', width: '100%', boxSizing: 'border-box' }}
                      required
                    />
                    <span style={{ fontSize: '0.75rem', color: '#aab2bd', marginTop: 4, display: 'block' }}>
                      Used for login and notifications
                    </span>
                  </div>

                  <hr style={{ margin: '1.25rem 0' }} />

                  {/* Password */}
                  <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1F1F1F', margin: '0 0 1rem', paddingBottom: '0.5rem', borderBottom: '1px solid #f0f0f0' }}>
                    Change Password
                  </p>

                  <div className="alert alert-info d-flex align-items-start gap-2"
                    style={{ borderRadius: 6, border: 'none', fontSize: '0.812rem', padding: '0.75rem 1rem' }}>
                    <i className="mdi mdi-information-outline mt-1" style={{ flexShrink: 0 }} />
                    <span>Leave the password field blank if you don't want to change it.</span>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="new_password" style={{ fontSize: '0.812rem', fontWeight: 600, color: '#1F1F1F', marginBottom: '0.35rem', display: 'block' }}>
                      <i className="mdi mdi-key text-warning me-1" />New Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPw ? 'text' : 'password'}
                        id="new_password"
                        value={newPassword}
                        onChange={e => { setNewPassword(e.target.value); setFormChanged(true); }}
                        placeholder="Enter new password (optional)"
                        style={{ height: '2.75rem', border: '1px solid #dee2e6', borderRadius: 4, fontSize: '0.875rem', padding: '0 3rem 0 1rem', width: '100%', boxSizing: 'border-box' }}
                      />
                      <i
                        className={`mdi ${showPw ? 'mdi-eye' : 'mdi-eye-off'}`}
                        onClick={() => setShowPw(p => !p)}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#aab2bd', fontSize: '1.1rem', zIndex: 5 }}
                      />
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#aab2bd', marginTop: 4, display: 'block' }}>
                      At least 8 characters with letters and numbers
                    </span>
                  </div>

                  {/* Action Bar */}
                  <div className="d-flex gap-2 mt-4 pt-3 border-top" style={{ flexWrap: 'wrap' }}>
                    <button type="submit" disabled={saving} style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      background: '#1F3BB3', color: '#fff', border: 'none', borderRadius: 5,
                      height: '2.75rem', padding: '0 1.5rem', fontSize: '0.875rem', fontWeight: 600,
                      cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.75 : 1,
                    }}>
                      {saving
                        ? <><i className="mdi mdi-loading mdi-spin" /> Saving…</>
                        : <><i className="mdi mdi-content-save" /> Save Changes</>
                      }
                    </button>
                    <button
                      type="button"
                      onClick={() => router.push('/profile', 'back')}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        height: '2.75rem', padding: '0 1.25rem', border: '1px solid #dee2e6',
                        color: '#6c7383', borderRadius: 5, fontSize: '0.875rem',
                        background: 'transparent', cursor: 'pointer',
                      }}>
                      <i className="mdi mdi-close" /> Cancel
                    </button>
                  </div>

                </div>
              </div>
            </div>

          </div>
        </form>
      </div>
    </Layout>
  );
};

export default EditProfile;