import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import { adminRegisterUser } from '../services/api';

const AdminRegister: React.FC = () => {
  const router = useIonRouter();
  const [adminKey, setAdminKey] = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showKey, setShowKey]   = useState(false);
  const [showPw, setShowPw]     = useState(false);
  const [showCpw, setShowCpw]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [reqs, setReqs] = useState({ length: false, letter: false, number: false });
  const [strength, setStrength] = useState(0);
  const [matchOk, setMatchOk]   = useState<boolean | null>(null);

  useEffect(() => { if (localStorage.getItem('user')) router.push('/dashboard', 'root'); }, []);

  const checkPw = (v: string) => {
    const r = { length: v.length >= 8, letter: /[a-zA-Z]/.test(v), number: /[0-9]/.test(v) };
    setReqs(r); setStrength([r.length, r.letter, r.number].filter(Boolean).length);
  };
  const strColor = ['', '#dc3545', '#ffc107', '#28a745'][strength];
  const strLabel = ['', 'Weak', 'Medium', 'Strong'][strength];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!adminKey.trim()) { setError('Admin registration key is required.'); return; }
    if (password !== confirmPw) { setError('Passwords do not match.'); return; }
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters with letters and numbers.'); return;
    }
    setLoading(true);
    try {
      const res = await adminRegisterUser({ email, password, admin_key: adminKey });
      if (res.status === 'success') {
        setSuccess('Admin account created! You can now sign in.'); setError('');
        setTimeout(() => router.push('/login', 'root'), 2000);
      } else { setError(res.message || 'Registration failed.'); }
    } catch { setError('Unable to connect. Please try again.'); }
    finally { setLoading(false); }
  };

  const inp: React.CSSProperties = { height: '2.75rem', border: '1px solid #dee2e6', borderRadius: 4, fontSize: '0.875rem', padding: '0 3rem 0 1rem', width: '100%', boxSizing: 'border-box' };
  const lbl: React.CSSProperties = { fontSize: '0.812rem', fontWeight: 600, display: 'block', marginBottom: '0.4rem' };
  const ReqIcon = ({ ok }: { ok: boolean }) => <i className={`mdi ${ok ? 'mdi-check-circle' : 'mdi-close-circle'}`} style={{ color: ok ? '#28a745' : undefined }} />;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', background: '#f4f5f7', padding: '2rem 1rem' }}>
      <div style={{ width: '100%', maxWidth: 440, background: '#fff', borderRadius: 8, padding: '1.75rem', margin: 'auto 0' }}>

        <div className="text-center mb-2">
          <img src="/assets/images/logo.svg" alt="logo" style={{ maxWidth: 90 }} />
        </div>
        <div className="text-center mb-2">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#dc3545', color: '#fff', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', padding: '4px 14px', borderRadius: 20 }}>
            <i className="mdi mdi-shield-crown" /> Admin Registration
          </span>
        </div>

        <h4 style={{ color: '#1F1F1F', fontWeight: 700, marginBottom: '0.15rem' }}>Create admin account</h4>
        <p style={{ color: '#6c7383', fontSize: '0.875rem', marginBottom: '1rem' }}>Register with administrator privileges.</p>

        {/* Security notice */}
        <div style={{ background: '#fffbeb', border: '1px solid #fbbf24', borderRadius: 6, padding: '0.75rem 1rem', marginBottom: '1rem', display: 'flex', gap: 10 }}>
          <i className="mdi mdi-shield-alert" style={{ color: '#d97706', fontSize: '1.25rem', flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong style={{ display: 'block', fontSize: '0.812rem', color: '#92400e', marginBottom: 2 }}>Secure registration required</strong>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#78350f', lineHeight: 1.5 }}>Requires a special key provided by the system administrator.</p>
          </div>
        </div>

        {error   && <div className="alert alert-danger"  style={{ borderRadius: 6, border: 'none', fontSize: '0.812rem', padding: '0.75rem 1rem' }}><i className="mdi mdi-alert-circle me-2" />{error}<button className="btn-close float-end" onClick={() => setError('')} /></div>}
        {success && <div className="alert alert-success" style={{ borderRadius: 6, border: 'none', fontSize: '0.812rem', padding: '0.75rem 1rem' }}><i className="mdi mdi-check-circle me-2" />{success}</div>}

        <form onSubmit={handleSubmit} autoComplete="off" noValidate>

          {/* Admin Key */}
          <div className="mb-2">
            <label style={lbl}>Admin registration key</label>
            <div style={{ position: 'relative' }}>
              <input type={showKey ? 'text' : 'password'} style={inp} placeholder="Enter special admin key"
                value={adminKey} onChange={e => setAdminKey(e.target.value)} required />
              <i className={`mdi ${showKey ? 'mdi-eye' : 'mdi-eye-off'}`} onClick={() => setShowKey(p => !p)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#aab2bd', fontSize: '1.1rem' }} />
            </div>
            <small style={{ fontSize: '0.75rem', color: '#aab2bd', display: 'block', marginTop: 4 }}>
              <i className="mdi mdi-information-outline me-1" />Contact the system administrator for this key
            </small>
          </div>

          {/* Email */}
          <div className="mb-2">
            <label style={lbl}>Email address</label>
            <input type="email" style={{ ...inp, padding: '0 1rem' }} placeholder="admin@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required />
          </div>

          {/* Password */}
          <div className="mb-2">
            <label style={lbl}>Password</label>
            <div style={{ position: 'relative' }}>
              <input type={showPw ? 'text' : 'password'} style={inp} placeholder="Create a strong admin password"
                value={password} onChange={e => { setPassword(e.target.value); checkPw(e.target.value); }} required />
              <i className={`mdi ${showPw ? 'mdi-eye' : 'mdi-eye-off'}`} onClick={() => setShowPw(p => !p)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#aab2bd', fontSize: '1.1rem' }} />
            </div>
            <div style={{ height: 4, background: '#e9ecef', borderRadius: 3, marginTop: 6, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: ['0%','33%','66%','100%'][strength], background: strColor, transition: 'width 0.3s ease' }} />
            </div>
            {strLabel && <small style={{ fontSize: '0.75rem', color: strColor, display: 'block', marginTop: 4 }}>{strLabel} password</small>}
            <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', fontSize: '0.75rem' }}>
              {[{ ok: reqs.length, t: 'At least 8 characters' }, { ok: reqs.letter, t: 'Contains letters' }, { ok: reqs.number, t: 'Contains numbers' }].map((r, i) => (
                <li key={i} style={{ color: r.ok ? '#28a745' : '#aab2bd', marginBottom: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <ReqIcon ok={r.ok} /> {r.t}
                </li>
              ))}
            </ul>
          </div>

          {/* Confirm Password */}
          <div className="mb-3">
            <label style={lbl}>Confirm password</label>
            <div style={{ position: 'relative' }}>
              <input type={showCpw ? 'text' : 'password'}
                className={matchOk === false ? 'is-invalid' : matchOk === true ? 'is-valid' : ''}
                style={inp} placeholder="Re-enter your password"
                value={confirmPw} onChange={e => { setConfirmPw(e.target.value); setMatchOk(e.target.value ? password === e.target.value : null); }} required />
              <i className={`mdi ${showCpw ? 'mdi-eye' : 'mdi-eye-off'}`} onClick={() => setShowCpw(p => !p)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#aab2bd', fontSize: '1.1rem' }} />
            </div>
            {matchOk !== null && <small style={{ fontSize: '0.75rem', color: matchOk ? '#28a745' : '#dc3545', display: 'block', marginTop: 4 }}>{matchOk ? 'Passwords match' : 'Passwords do not match'}</small>}
          </div>

          <button type="submit" disabled={loading} style={{ display: 'block', width: '100%', background: '#1F3BB3', color: '#fff', border: 'none', borderRadius: 5, height: '2.75rem', fontSize: '0.875rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.75 : 1 }}>
            {loading ? <><i className="mdi mdi-loading mdi-spin me-2" />Creating…</> : <><i className="mdi mdi-shield-crown me-2" />CREATE ADMIN ACCOUNT</>}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '1.25rem 0', color: '#aab2bd', fontSize: '0.8rem' }}>
          <span style={{ flex: 1, borderTop: '1px solid #dee2e6' }} />Other options<span style={{ flex: 1, borderTop: '1px solid #dee2e6' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <button onClick={() => router.push('/register', 'back')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: '2.75rem', border: '1px solid #6c7383', color: '#6c7383', borderRadius: 5, fontSize: '0.875rem', fontWeight: 500, background: 'transparent', cursor: 'pointer' }}>
            <i className="mdi mdi-account-plus" /> Regular User
          </button>
          <button onClick={() => router.push('/login', 'root')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, height: '2.75rem', border: '1px solid #1F3BB3', color: '#1F3BB3', borderRadius: 5, fontSize: '0.875rem', fontWeight: 500, background: 'transparent', cursor: 'pointer' }}>
            <i className="mdi mdi-login" /> Sign In
          </button>
        </div>
        <p style={{ textAlign: 'center', marginTop: '1rem', marginBottom: 0, fontSize: '0.75rem', color: '#aab2bd' }}>
          <i className="mdi mdi-shield-lock" /> Admin accounts have full system access
        </p>
      </div>
    </div>
  );
};

export default AdminRegister;