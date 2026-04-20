import React from 'react';
import { useIonRouter } from '@ionic/react';
import { useLocation } from 'react-router-dom';

const Sidebar: React.FC = () => {
  const router   = useIonRouter();
  const location = useLocation();
  const user     = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin  = user.user_role === 'admin';

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  /* Close mobile sidebar after navigation */
  const closeSidebar = () => {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('active');
    document.body.classList.remove('sidebar-open');
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) overlay.remove();
  };

  const handleLogout = () => {
    closeSidebar();
    localStorage.removeItem('user');
    router.push('/login', 'root');
  };

  const navigate = (path: string) => {
    closeSidebar();
    router.push(path, 'forward');
  };

  const NavItem = ({
    path, icon, label, danger = false,
  }: {
    path: string; icon: string; label: string; danger?: boolean;
  }) => (
    <li className={`nav-item${isActive(path) ? ' active' : ''}`}>
      <button
        className="nav-link"
        onClick={() => navigate(path)}
        style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
      >
        <i className={`mdi ${icon} menu-icon${danger ? ' text-danger' : ''}`} />
        <span className={`menu-title${danger ? ' text-danger' : ''}`}>{label}</span>
      </button>
    </li>
  );

  const LogoutItem = ({ icon }: { icon: string }) => (
    <li className="nav-item">
      <button
        className="nav-link"
        onClick={handleLogout}
        style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
      >
        <i className={`mdi ${icon} menu-icon text-danger`} />
        <span className="menu-title text-danger">Logout</span>
      </button>
    </li>
  );

  return (
    <nav className="sidebar sidebar-offcanvas" id="sidebar">
      <ul className="nav">

        {isAdmin ? (
          <>
            <NavItem path="/admin-dashboard"     icon="mdi-shield-crown"    label="Admin Dashboard" />

            <li className="nav-item nav-category">User Management</li>
            <NavItem path="/admin/pending-users" icon="mdi-account-clock"   label="Pending Approvals" />
            <NavItem path="/admin/all-users"     icon="mdi-account-group"   label="All Users" />

            <li className="nav-item nav-category">QR Code Management</li>
            <NavItem path="/admin/all-qr-codes"  icon="mdi-qrcode"          label="All QR Codes" />

            <li className="nav-item nav-category">System</li>
            <NavItem path="/admin/activity-logs" icon="mdi-history"         label="Activity Logs" />
            <NavItem path="/profile"             icon="mdi-account-circle"  label="My Profile" />
            <LogoutItem icon="mdi-logout" />
          </>
        ) : (
          <>
            <li className="nav-item nav-category">QR System</li>
            <NavItem path="/dashboard"            icon="mdi-qrcode"               label="QR Dashboard" />
            <NavItem path="/generate-certificate" icon="mdi-certificate"          label="Generate Certificate" />
            <NavItem path="/generate-ticket"      icon="mdi-ticket"               label="Generate Ticket" />
            <NavItem path="/generate-id"          icon="mdi-card-account-details" label="Generate ID Card" />
            <NavItem path="/qr-scanner"           icon="mdi-qrcode-scan"          label="QR Scanner" />
            <NavItem path="/qr-records"           icon="mdi-view-list"            label="All QR Records" />

            <hr className="sidebar-divider" />

            <li className="nav-item nav-category">Account</li>
            <NavItem path="/profile" icon="mdi-account-outline" label="My Profile" />
            <LogoutItem icon="mdi-power" />
          </>
        )}

      </ul>
    </nav>
  );
};

export default Sidebar;