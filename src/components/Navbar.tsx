import React, { useState, useRef, useEffect } from 'react';
import { useIonRouter } from '@ionic/react';

const CI3_URL = 'https://itservicesph.com/IT383/ANDRADA/Andrada';

const Navbar: React.FC = () => {
  const router   = useIonRouter();
  const user     = JSON.parse(localStorage.getItem('user') || '{}');
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef  = useRef<HTMLLIElement>(null);

  const username   = user.user_email ? user.user_email.split('@')[0] : 'User';
  const isAdmin    = user.user_role === 'admin';
  const profilePic = user.profile_picture
    ? `${CI3_URL}/uploads/profile/${user.profile_picture}?t=${Date.now()}`
    : '/assets/images/faces/face8.jpg';

  const dashboardPath = isAdmin ? '/admin-dashboard' : '/dashboard';

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login', 'root');
  };

  const closeSidebar = () => {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('active');
    document.body.classList.remove('sidebar-open');
  };

  const handleMinimize = () => {
    document.body.classList.toggle('sidebar-icon-only');
  };

  const handleOffcanvas = () => {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    const isOpen = sidebar.classList.contains('active');
    if (isOpen) {
      closeSidebar();
    } else {
      sidebar.classList.add('active');
      document.body.classList.add('sidebar-open');
    }
  };

  /* Close dropdown on outside click */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => () => closeSidebar(), []);

  return (
    <nav className="navbar default-layout col-lg-12 col-12 p-0 fixed-top d-flex align-items-top flex-row">

      {/* ── Brand ── */}
      <div className="text-center navbar-brand-wrapper d-flex align-items-center justify-content-start">
        <div className="me-3">
          <button
            className="navbar-toggler navbar-toggler align-self-center d-none d-lg-block"
            type="button" onClick={handleMinimize}
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <span className="icon-menu" />
          </button>
        </div>
        <div>
          <button className="navbar-brand brand-logo"
            onClick={() => router.push(dashboardPath, 'root')}
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>
            <img src="/assets/images/logo.svg" alt="logo" />
          </button>
          <button className="navbar-brand brand-logo-mini"
            onClick={() => router.push(dashboardPath, 'root')}
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>
            <img src="/assets/images/logo-mini.svg" alt="logo" />
          </button>
        </div>
      </div>

      {/* ── Right side ── */}
      <div className="navbar-menu-wrapper d-flex align-items-top">
        <ul className="navbar-nav">
          <li className="nav-item fw-semibold d-none d-lg-block ms-0">
            <h1 className="welcome-text">
              {isAdmin ? 'Welcome, ' : 'Hello, '}
              <span className="text-black fw-bold">
                {isAdmin ? user.user_email : username}
              </span>
              {isAdmin && (
                <span style={{
                  background: '#dc3545', color: '#fff', padding: '2px 10px',
                  borderRadius: 12, fontSize: 10, fontWeight: 700,
                  letterSpacing: '0.5px', marginLeft: 8, textTransform: 'uppercase',
                }}>
                  <i className="mdi mdi-shield-crown" /> Admin
                </span>
              )}
            </h1>
            <h3 className="welcome-sub-text">
              {isAdmin ? 'System Administrator Dashboard' : 'QR Dashboard'}
            </h3>
          </li>
        </ul>

        <ul className="navbar-nav ms-auto">
          {!isAdmin && (
            <li className="nav-item dropdown">
              <a className="nav-link count-indicator" href="#"
                id="notificationDropdown" data-bs-toggle="dropdown">
                <i className="icon-bell" /><span className="count" />
              </a>
              <div className="dropdown-menu dropdown-menu-right navbar-dropdown preview-list pb-0">
                <a className="dropdown-item py-3 border-bottom" href="#">
                  <p className="mb-0 fw-medium float-start">Notifications</p>
                </a>
                <a className="dropdown-item preview-item py-3" href="#">
                  <div className="preview-thumbnail">
                    <i className="mdi mdi-alert m-auto text-primary" />
                  </div>
                  <div className="preview-item-content">
                    <h6 className="preview-subject fw-normal text-dark mb-1">Welcome to QR System!</h6>
                    <p className="fw-light small-text mb-0">Just now</p>
                  </div>
                </a>
              </div>
            </li>
          )}

          <li ref={dropRef}
            className="nav-item dropdown d-none d-lg-block user-dropdown"
            style={{ position: 'relative' }}>
            <button className="nav-link" onClick={() => setDropOpen(o => !o)}
              style={{ background: 'none', border: 'none', padding: '0.5rem', cursor: 'pointer' }}>
              <img className="img-xs rounded-circle" src={profilePic}
                onError={(e) => { (e.target as HTMLImageElement).src = '/assets/images/faces/face8.jpg'; }}
                alt="Profile" />
            </button>
            {dropOpen && (
              <div className="dropdown-menu dropdown-menu-right navbar-dropdown show"
                style={{ display: 'block', position: 'absolute', right: 0, top: '100%', zIndex: 1003 }}>
                <div className="dropdown-header text-center">
                  <img className="img-md rounded-circle" src={profilePic}
                    onError={(e) => { (e.target as HTMLImageElement).src = '/assets/images/faces/face8.jpg'; }}
                    alt="Profile" />
                  <p className="mb-1 mt-3 fw-semibold">{user.user_email}</p>
                  <p className="fw-light text-muted mb-0">{isAdmin ? 'Administrator' : 'User'}</p>
                </div>
                <button className="dropdown-item"
                  onClick={() => { setDropOpen(false); router.push('/profile', 'forward'); }}
                  style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}>
                  <i className="dropdown-item-icon mdi mdi-account-outline text-primary me-2" /> My Profile
                </button>
                <button className="dropdown-item"
                  onClick={() => { setDropOpen(false); router.push('/edit-profile', 'forward'); }}
                  style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}>
                  <i className="dropdown-item-icon mdi mdi-account-edit text-primary me-2" /> Edit Profile
                </button>
                <button className="dropdown-item" onClick={handleLogout}
                  style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}>
                  <i className="dropdown-item-icon mdi mdi-power text-primary me-2" /> Sign Out
                </button>
              </div>
            )}
          </li>
        </ul>

        {/* Mobile profile avatar */}
        <a className="d-lg-none align-self-center me-2" href="#"
          onClick={(e) => { e.preventDefault(); router.push('/profile', 'forward'); }}
          style={{ flexShrink: 0, lineHeight: 0 }}>
          <img className="rounded-circle" src={profilePic}
            onError={(e) => { (e.target as HTMLImageElement).src = '/assets/images/faces/face8.jpg'; }}
            alt="Profile"
            style={{
              width: 34, height: 34, objectFit: 'cover',
              border: `2px solid ${isAdmin ? '#dc3545' : '#1F3BB3'}`,
              display: 'block',
            }} />
        </a>

        {/* Mobile hamburger */}
        <button
          className="navbar-toggler navbar-toggler-right d-lg-none align-self-center"
          type="button" onClick={handleOffcanvas}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <span className="mdi mdi-menu" />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;