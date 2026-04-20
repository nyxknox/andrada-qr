import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

interface Props { children: React.ReactNode; }

const layoutStyles = `
  /* ── Active sidebar item ── */
  .sidebar .nav .nav-item.active > .nav-link {
    background: #ffffff !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    border-radius: 8px;
  }
  .sidebar .nav .nav-item.active > .nav-link .menu-title {
    color: #1F3BB3 !important;
    font-weight: 600;
  }
  .sidebar .nav .nav-item.active > .nav-link .menu-icon {
    color: #1F3BB3 !important;
  }

  /* ── Nav-category section labels ── */
  .sidebar .nav .nav-item.nav-category {
    color: #404040;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    padding: 20px 35px 5px 35px;
    margin: 0;
    border-bottom: none;
    letter-spacing: 0.5px;
  }

  /* ── Nav link base styles ── */
  .sidebar .nav .nav-item .nav-link {
    display: flex;
    align-items: center;
    padding: 10px 35px;
    color: #484848;
    font-size: 14px;
    font-weight: 400;
    border-radius: 0px 20px 20px 0px;
    transition: all 0.25s ease;
    white-space: nowrap;
  }

  /* ── Hover state ── */
  .sidebar .nav .nav-item .nav-link:hover {
    background: #ffffff;
    color: #1F3BB3;
  }
  .sidebar .nav .nav-item .nav-link:hover .menu-icon,
  .sidebar .nav .nav-item .nav-link:hover .menu-title {
    color: #1F3BB3;
  }

  /* ── Menu icon ── */
  .sidebar .nav .nav-item .nav-link .menu-icon {
    font-size: 22px;
    margin-right: 1rem;
    line-height: 1;
    color: #484848;
    vertical-align: middle;
  }

  /* ── Menu title ── */
  .sidebar .nav .nav-item .nav-link .menu-title {
    font-size: 14px;
    line-height: 1;
    vertical-align: middle;
    display: inline-block;
  }

  /* ── Danger (logout) always red ── */
  .sidebar .nav .nav-item .nav-link .text-danger,
  .sidebar .nav .nav-item .nav-link:hover .text-danger {
    color: #F95F53 !important;
  }

  /* ── Sidebar divider ── */
  .sidebar-divider {
    border: none;
    border-top: 1px solid rgba(0, 0, 0, 0.07);
    margin: 8px 35px;
  }

  /* ── Navbar profile image – desktop ── */
  .navbar .navbar-nav .nav-item .nav-link img.img-xs {
    width: 40px;
    height: 40px;
    object-fit: cover;
  }

  /* ── Dropdown header profile image ── */
  .dropdown-header img.img-md {
    width: 80px;
    height: 80px;
    object-fit: cover;
    border: 3px solid #1F3BB3;
  }

  /* ── Mobile responsive sidebar ── */
  @media (max-width: 991px) {
    .sidebar .nav .nav-item .nav-link {
      border-radius: 0;
    }
    .sidebar .nav .nav-item.nav-category {
      padding: 15px 20px 5px 20px;
    }
    .sidebar .nav .nav-item .nav-link {
      padding: 10px 20px;
    }
  }
`;

const Layout: React.FC<Props> = ({ children }) => (
  <>
    {/* Inject scoped styles once at the top of the layout tree */}
    <style>{layoutStyles}</style>

    <div className="container-scroller">
      <Navbar />
      <div className="container-fluid page-body-wrapper">
        <Sidebar />
        <div className="main-panel">
          <div className="content-wrapper">
            {children}
          </div>

          <footer className="footer">
            <div className="d-sm-flex justify-content-center justify-content-sm-between">
              <span className="text-muted text-center text-sm-left d-block d-sm-inline-block">
                Andrada QR System © 2025. All rights reserved.
              </span>
              <span className="float-none float-sm-end d-block mt-1 mt-sm-0 text-center">
                Powered by <span className="text-primary">React + CodeIgniter 3</span>
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  </>
);

export default Layout;