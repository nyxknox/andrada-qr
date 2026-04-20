import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react';
import { registerUser } from '../services/api';

const Register: React.FC = () => {
  const router = useIonRouter();

  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [confirmPw, setConfirmPw]   = useState('');
  const [showPw, setShowPw]         = useState(false);
  const [showCpw, setShowCpw]       = useState(false);
  const [terms, setTerms]           = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState('');
  const [emailValid, setEmailValid] = useState<boolean | null>(null);
  const [matchMsg, setMatchMsg]     = useState('');
  const [matchOk, setMatchOk]       = useState<boolean | null>(null);
  const [strength, setStrength]     = useState(0);
  const [strengthLabel, setStrengthLabel] = useState('');
  const [reqs, setReqs] = useState({ length: false, letter: false, number: false });

  useEffect(() => {
    if (localStorage.getItem('user')) router.push('/dashboard', 'root');
  }, []);

  const checkPassword = (val: string) => {
    const r = { length: val.length >= 8, letter: /[a-zA-Z]/.test(val), number: /[0-9]/.test(val) };
    setReqs(r);
    const score = [r.length, r.letter, r.number].filter(Boolean).length;
    setStrength(score);
    setStrengthLabel(!val ? '' : score === 1 ? 'Weak password' : score === 2 ? 'Medium password' : 'Strong password');
  };

  const checkMatch = (val: string) => {
    if (!val) { setMatchMsg(''); setMatchOk(null); return; }
    const ok = password === val;
    setMatchMsg(ok ? 'Passwords match' : 'Passwords do not match');
    setMatchOk(ok);
  };

  const strengthColor = ['', '#dc3545', '#ffc107', '#28a745'][strength];
  const strengthWidth = ['0%', '33%', '66%', '100%'][strength];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPw)  { setError('Passwords do not match!'); return; }
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters with letters and numbers.'); return;
    }
    if (!terms) { setError('You must agree to the Terms & Conditions.'); return; }

    setLoading(true);
    try {
      const res = await registerUser({ email, password });
      if (res.status === 'success') {
        setSuccess('Account created! You can now sign in.');
        setTimeout(() => router.push('/login', 'root'), 2000);
      } else {
        setError(res.message || 'Registration failed. Please try again.');
      }
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      background: '#f4f5f7',
      padding: '2rem 1rem',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 440,
        background: '#ffffff',
        borderRadius: 8,
        padding: '1.75rem',
        margin: 'auto 0',
        animation: 'fadeInUp 0.4s ease both',
      }}>

        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(18px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          .reg-input {
            height: 2.75rem;
            border: 1px solid #dee2e6;
            border-radius: 4px;
            font-size: 0.875rem;
            padding: 0 1rem;
            width: 100%;
            box-sizing: border-box;
            outline: none;
            transition: border-color 0.15s, box-shadow 0.15s;
          }
          .reg-input:focus {
            border-color: #1F3BB3;
            box-shadow: 0 0 0 0.15rem rgba(31,59,179,0.15);
          }
          .reg-input.is-invalid { border-color: #dc3545; }
          .reg-input.is-valid   { border-color: #28a745; }
          .reg-input-pw { padding-right: 3rem !important; }

          .reg-toggle {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            cursor: pointer;
            color: #aab2bd;
            font-size: 1.1rem;
            line-height: 1;
            z-index: 5;
            transition: color 0.2s;
          }
          .reg-toggle:hover { color: #1F3BB3; }

          .reg-btn-primary {
            display: block;
            width: 100%;
            background: #1F3BB3;
            color: #fff;
            border: none;
            border-radius: 5px;
            height: 2.75rem;
            font-size: 0.875rem;
            font-weight: 600;
            letter-spacing: 0.03em;
            cursor: pointer;
            transition: background 0.2s, box-shadow 0.2s;
          }
          .reg-btn-primary:hover {
            background: #172d88;
            box-shadow: 0 4px 14px rgba(31,59,179,0.28);
          }
          .reg-btn-primary:disabled {
            opacity: 0.75;
            pointer-events: none;
          }

          .reg-btn-outline {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            height: 2.75rem;
            border: 1px solid #1F3BB3;
            color: #1F3BB3;
            border-radius: 5px;
            font-size: 0.875rem;
            font-weight: 500;
            background: transparent;
            cursor: pointer;
            transition: background 0.2s, color 0.2s;
            flex: 1;
          }
          .reg-btn-outline:hover { background: #1F3BB3; color: #fff; }

          .reg-btn-outline-danger {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            height: 2.75rem;
            border: 1px solid #dc3545;
            color: #dc3545;
            border-radius: 5px;
            font-size: 0.875rem;
            font-weight: 500;
            background: transparent;
            cursor: pointer;
            transition: background 0.2s, color 0.2s;
            flex: 1;
          }
          .reg-btn-outline-danger:hover { background: #dc3545; color: #fff; }

          .reg-divider {
            display: flex;
            align-items: center;
            gap: 12px;
            margin: 1.25rem 0;
            color: #aab2bd;
            font-size: 0.8rem;
          }
          .reg-divider::before,
          .reg-divider::after {
            content: '';
            flex: 1;
            border-top: 1px solid #dee2e6;
          }

          .req-item {
            color: #aab2bd;
            margin-bottom: 3px;
            display: flex;
            align-items: center;
            gap: 5px;
            font-size: 0.75rem;
          }
          .req-item.valid { color: #28a745; }
        `}</style>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <img src="/assets/images/logo.svg" alt="" style={{ maxWidth: 90 }}
               onError={(e) => (e.currentTarget.style.display = 'none')} />
        </div>

        {/* Heading */}
        <h4 style={{ color: '#1F1F1F', fontWeight: 700, marginBottom: '0.15rem' }}>
          Create your account
        </h4>
        <p style={{ color: '#6c7383', fontSize: '0.875rem', marginBottom: '1rem' }}>
          Join the Andrada QR System today.
        </p>

        {/* Alerts */}
        {error && (
          <div style={{
            background: '#f8d7da', borderRadius: 6, fontSize: '0.812rem',
            padding: '0.75rem 1rem', marginBottom: '1rem',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
          }}>
            <span style={{ color: '#842029' }}>
              <i className="mdi mdi-alert-circle me-2" />{error}
            </span>
            <button onClick={() => setError('')} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#842029', fontSize: '1rem', lineHeight: 1, flexShrink: 0,
            }}>✕</button>
          </div>
        )}
        {success && (
          <div style={{
            background: '#d1e7dd', borderRadius: 6, fontSize: '0.812rem',
            padding: '0.75rem 1rem', marginBottom: '1rem', color: '#0f5132',
          }}>
            <i className="mdi mdi-check-circle me-2" />{success}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} autoComplete="off" noValidate>

          {/* Email */}
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ fontSize: '0.812rem', fontWeight: 600, color: '#1F1F1F', display: 'block', marginBottom: '0.4rem' }}>
              Email address
            </label>
            <input
              type="email"
              className={`reg-input${emailValid === false ? ' is-invalid' : emailValid === true ? ' is-valid' : ''}`}
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onBlur={() => setEmailValid(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))}
              required
            />
            <small style={{ fontSize: '0.75rem', color: '#aab2bd', marginTop: 4, display: 'block' }}>
              This will be your username for login.
            </small>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ fontSize: '0.812rem', fontWeight: 600, color: '#1F1F1F', display: 'block', marginBottom: '0.4rem' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                className="reg-input reg-input-pw"
                placeholder="Create a strong password"
                value={password}
                onChange={e => { setPassword(e.target.value); checkPassword(e.target.value); }}
                required
              />
              <i className={`mdi ${showPw ? 'mdi-eye' : 'mdi-eye-off'} reg-toggle`}
                 onClick={() => setShowPw(p => !p)} />
            </div>
            {/* Strength bar */}
            <div style={{ height: 4, background: '#e9ecef', borderRadius: 3, marginTop: 6, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: strengthWidth, background: strengthColor, transition: 'width 0.3s ease, background-color 0.3s ease' }} />
            </div>
            {strengthLabel && (
              <small style={{ fontSize: '0.75rem', color: strengthColor, marginTop: 4, display: 'block' }}>
                {strengthLabel}
              </small>
            )}
            {/* Requirements */}
            <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0' }}>
              {[
                { ok: reqs.length, label: 'At least 8 characters' },
                { ok: reqs.letter, label: 'Contains letters' },
                { ok: reqs.number, label: 'Contains numbers' },
              ].map((r, i) => (
                <li key={i} className={`req-item${r.ok ? ' valid' : ''}`}>
                  <i className={`mdi ${r.ok ? 'mdi-check-circle' : 'mdi-close-circle'}`} />
                  {r.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: '0.75rem' }}>
            <label style={{ fontSize: '0.812rem', fontWeight: 600, color: '#1F1F1F', display: 'block', marginBottom: '0.4rem' }}>
              Confirm password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showCpw ? 'text' : 'password'}
                className={`reg-input reg-input-pw${matchOk === false ? ' is-invalid' : matchOk === true ? ' is-valid' : ''}`}
                placeholder="Re-enter your password"
                value={confirmPw}
                onChange={e => { setConfirmPw(e.target.value); checkMatch(e.target.value); }}
                required
              />
              <i className={`mdi ${showCpw ? 'mdi-eye' : 'mdi-eye-off'} reg-toggle`}
                 onClick={() => setShowCpw(p => !p)} />
            </div>
            {matchMsg && (
              <small style={{ fontSize: '0.75rem', color: matchOk ? '#28a745' : '#dc3545', marginTop: 4, display: 'block' }}>
                {matchMsg}
              </small>
            )}
          </div>

          {/* Terms */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0.75rem 0 1.25rem' }}>
            <input type="checkbox" className="form-check-input" id="terms"
              checked={terms} onChange={e => setTerms(e.target.checked)}
              style={{ margin: 0, flexShrink: 0 }} />
            <label htmlFor="terms" style={{ fontSize: '0.812rem', color: '#6c7383', margin: 0 }}>
              I agree to the <span style={{ color: '#1F3BB3', cursor: 'pointer' }}>Terms &amp; Conditions</span>
            </label>
          </div>

          {/* Submit */}
          <button type="submit" className="reg-btn-primary" disabled={loading}>
            {loading
              ? <><i className="mdi mdi-loading mdi-spin me-2" />Creating account…</>
              : <><i className="mdi mdi-account-plus me-2" />CREATE ACCOUNT</>
            }
          </button>

        </form>

        {/* Divider */}
        <div className="reg-divider">Already have an account?</div>

        {/* Bottom buttons */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="reg-btn-outline" onClick={() => router.push('/login', 'back')}>
            <i className="mdi mdi-login" /> Sign In
          </button>
          <button className="reg-btn-outline-danger" onClick={() => router.push('/admin-register', 'forward')}>
            <i className="mdi mdi-shield-crown" /> Admin
          </button>
        </div>

        {/* Footer note */}
        <p style={{ textAlign: 'center', marginTop: '1rem', marginBottom: 0, fontSize: '0.75rem', color: '#aab2bd' }}>
          <i className="mdi mdi-information-outline" /> Your account will be reviewed by an administrator
        </p>

      </div>
    </div>
  );
};

export default Register;