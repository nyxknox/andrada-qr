import React from 'react';
import { Redirect } from 'react-router-dom';

interface Props { children: React.ReactNode; adminOnly?: boolean; }

const PrivateRoute: React.FC<Props> = ({ children, adminOnly = false }) => {
  const raw = localStorage.getItem('user');

  // 1. Not logged in at all
  if (!raw) return <Redirect to="/login" />;

  const user = JSON.parse(raw);
  const isAdmin    = user.user_role === 'admin';
  const isApproved = isAdmin || user.status === 'approved' || user.approved === 1 || user.approved === '1';

  // 2. Admin-only route — redirect non-admins away immediately
  if (adminOnly && !isAdmin) return <Redirect to="/dashboard" />;

  // 3. Not yet approved — send to pending page
  if (!isApproved) return <Redirect to="/pending-approval" />;

  return <>{children}</>;
};

export default PrivateRoute;