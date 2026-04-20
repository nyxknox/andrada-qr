import React, { useState, useEffect } from 'react';
import { useIonRouter } from '@ionic/react';

const CI3_URL = 'https://itservicesph.com/IT383/ANDRADA/Andrada';

const loginStyles = `
  .auth-root {
    position: fixed;
    inset: 0;
    display: flex;
    background: #ffffff;
  }

  /* ══ RIGHT PANEL (now full width) ══ */
  .auth-right {
    flex: 1;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    overflow-y: auto;
  }
  .auth-form-wrap {
    width: 100%;
    max-width: 400px;
    animation: fadeInUp 0.4s ease both;
  }
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── Form controls ── */
  .auth-form-wrap .form-control {
    height: 2.75rem;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    font-size: 0.875rem;
    padding: 0 1rem;
    width: 100%;
    box-sizing: border-box;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
    display: block;
  }
  .auth-form-wrap .form-control:focus {
    border-color: #1F3BB3;
    box-shadow: 0 0 0 0.15rem rgba(31,59,179,0.15);
  }
  .auth-form-wrap .form-label {
    font-size: 0.812rem;
    font-weight: 600;
    color: #1F1F1F;
    margin-bottom: 0.4rem;
    display: block;
  }

  /* ── Password wrapper ── */
  .password-wrap { position: relative; }
  .password-wrap .form-control { padding-right: 3rem; }
  .password-toggle {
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
  .password-toggle:hover { color: #1F3BB3; }

  /* ── Sign-in button ── */
  .btn-sign-in {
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
  .btn-sign-in:hover { background: #172d88; box-shadow: 0 4px 14px rgba(31,59,179,0.28); }
  .btn-sign-in:disabled { opacity: 0.75; pointer-events: none; }

  /* ── Register button ── */
  .btn-register {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    height: 2.75rem;
    border: 1px solid #1F3BB3;
    color: #1F3BB3;
    border-radius: 5px;
    font-size: 0.875rem;
    font-weight: 500;
    background: transparent;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
  }
  .btn-register:hover { background: #1F3BB3; color: #fff; }

  /* ── Divider ── */
  .auth-divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 1.25rem 0;
    color: #aab2bd;
    font-size: 0.8rem;
  }
  .auth-divider::before,
  .auth-divider::after {
    content: '';
    flex: 1;
    border-top: 1px solid #dee2e6;
  }

  /* ── Alert ── */
  .auth-alert-danger {
    background: #fde8e7;
    border-radius: 6px;
    font-size: 0.812rem;
    padding: 0.75rem 1rem;
    margin-bottom: 1rem;
    color: #c0392b;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  /* ── Remember / forgot row ── */
  .auth-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0.75rem 0 1.25rem;
  }
  .auth-meta .form-check {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
  }
  .auth-meta .form-check-label {
    font-size: 0.812rem;
    color: #6c7383;
    margin: 0;
  }
  .auth-meta .forgot-link {
    font-size: 0.812rem;
    color: #1F3BB3;
    text-decoration: none;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
  }
  .auth-meta .forgot-link:hover { text-decoration: underline; }

  /* ── Logo on top ── */
  .auth-logo {
    text-align: center;
    margin-bottom: 2rem;
  }
  .auth-logo img {
    max-width: 130px;
  }
`;

const Login: React.FC = () => {
  const router = useIonRouter();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  useEffect(() => {
    document.body.classList.add('auth-page');
    return () => document.body.classList.remove('auth-page');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${CI3_URL}/index.php/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      console.log('Login response:', data);

      if (data.status === 'success') {
        localStorage.setItem('user', JSON.stringify(data.user));
        const role     = data.user.user_role || 'public';
        const approved = Number(data.user.approved);
        console.log('Role:', role, 'Approved:', approved);

        if (approved !== 1) {
          router.push('/pending-approval', 'root');
        } else if (role === 'admin') {
          router.push('/admin-dashboard', 'root');
        } else {
          router.push('/dashboard', 'root');
        }
      } else {
        setError(data.message || 'Invalid email or password.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Cannot connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{loginStyles}</style>

      <div className="auth-root">
        <div className="auth-right">
          <div className="auth-form-wrap">

            {/* Logo */}
            <div className="auth-logo">
              <img src="/assets/images/logo.svg" alt="Andrada QR System" />
            </div>

            <h4 style={{ color: '#1F1F1F', fontWeight: 700, marginBottom: '0.25rem' }}>
              Welcome back!
            </h4>
            <p style={{ color: '#6c7383', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              Sign in to continue to your QR dashboard.
            </p>

            {error && (
              <div className="auth-alert-danger">
                <i className="mdi mdi-alert-circle" />
                {error}
                <button onClick={() => setError('')}
                  style={{ marginLeft: 'auto', background: 'none', border: 'none',
                    cursor: 'pointer', color: '#c0392b', fontSize: '1.2rem', lineHeight: 1 }}>
                  ×
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} autoComplete="off" noValidate>

              <div className="mb-3">
                <label className="form-label">Email address</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>

              <div className="mb-1">
                <label className="form-label">Password</label>
                <div className="password-wrap">
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="form-control"
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <i
                    className={`mdi ${showPw ? 'mdi-eye' : 'mdi-eye-off'} password-toggle`}
                    onClick={() => setShowPw(p => !p)}
                  />
                </div>
              </div>

              <div className="auth-meta">
                <div className="form-check">
                  <input type="checkbox" className="form-check-input" id="remember" />
                  <label className="form-check-label" htmlFor="remember">
                    Keep me signed in
                  </label>
                </div>
                <button type="button" className="forgot-link"
                  onClick={() => alert('Please contact the administrator to reset your password.')}>
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="btn-sign-in" disabled={loading}>
                {loading
                  ? <><i className="mdi mdi-loading mdi-spin me-2" />Signing in…</>
                  : <><i className="mdi mdi-login me-2" />SIGN IN</>
                }
              </button>

            </form>

            <div className="auth-divider">New to Andrada QR System?</div>

            <button className="btn-register"
              onClick={() => router.push('/register', 'forward')}>
              <i className="mdi mdi-account-plus" /> Create New Account
            </button>

            <p style={{ textAlign: 'center', marginTop: '1.5rem',
              marginBottom: 0, fontSize: '0.75rem', color: '#aab2bd' }}>
              <i className="mdi mdi-shield-lock" /> Secured with AES-256 encryption
            </p>

          </div>
        </div>
      </div>
    </>
  );
};

export default Login;