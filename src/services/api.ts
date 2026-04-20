// ─────────────────────────────────────────────────────────────────
//  src/services/api.ts  –  Andrada QR System
//  Backend: https://itservicesph.com/IT383/ANDRADA/Andrada
// ─────────────────────────────────────────────────────────────────

const BASE_URL = 'https://itservicesph.com/IT383/ANDRADA/Andrada/index.php';

const getUserId = (): number => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  // API may return 'id' or 'user_id' — handle both
  return user.user_id || user.id || 0;
};

// ── Auth ──────────────────────────────────────────────────────────

export const loginUser = async (params: { email: string; password: string }) => {
  const res = await fetch(`${BASE_URL}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return res.json();
};

export const registerUser = async (params: { email: string; password: string }) => {
  const res = await fetch(`${BASE_URL}/api/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return res.json();
};

export const adminRegisterUser = async (params: { email: string; password: string; admin_key: string }) => {
  const res = await fetch(`${BASE_URL}/api/admin_register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return res.json();
};

// ── Dashboard ─────────────────────────────────────────────────────

export const getDashboardStats = async () => {
  const res = await fetch(`${BASE_URL}/api/get_dashboard_stats`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId() }),
  });
  return res.json();
};

// ── Profile ───────────────────────────────────────────────────────

export const getProfile = async () => {
  const res = await fetch(`${BASE_URL}/api/get_profile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId() }),
  });
  return res.json();
};

export const updateProfile = async (formData: FormData) => {
  const res = await fetch(`${BASE_URL}/api/update_profile`, {
    method: 'POST',
    body: formData,
  });
  return res.json();
};

// ── QR Records ────────────────────────────────────────────────────

export const getQrRecords = async () => {
  const res = await fetch(`${BASE_URL}/api/get_qr_records`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId() }),
  });
  return res.json();
};

export const getQrRecordById = async (record_id: number) => {
  const res = await fetch(`${BASE_URL}/api/get_qr_record_by_id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId(), record_id }),
  });
  return res.json();
};

export const deleteQrRecord = async (record_id: number) => {
  const res = await fetch(`${BASE_URL}/api/delete_qr_record`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId(), record_id }),
  });
  return res.json();
};

// ── Generate QR ───────────────────────────────────────────────────

export const generateCertificate = async (params: {
  certificate_title: string; course_program: string;
  certificate_number: string; holder_name: string;
  holder_email: string; completion_date: string; expiry_date: string;
}) => {
  const res = await fetch(`${BASE_URL}/api/generate_certificate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId(), ...params }),
  });
  return res.json();
};

export const generateTicket = async (params: {
  event_name: string; event_date: string; event_location: string;
  holder_name: string; holder_email: string; ticket_type: string;
  seat_number: string; ticket_number: string; expiry_date: string;
}) => {
  const res = await fetch(`${BASE_URL}/api/generate_ticket`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId(), ...params }),
  });
  return res.json();
};

export const generateIdCard = async (params: {
  id_type: string; id_number: string; holder_name: string;
  holder_email: string; organization: string; department: string;
  position: string; valid_from: string; valid_until: string; expiry_date: string;
}) => {
  const res = await fetch(`${BASE_URL}/api/generate_id_card`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId(), ...params }),
  });
  return res.json();
};

// ── Scanner / Verify ──────────────────────────────────────────────

export const verifyQrCode = async (qr_data: string) => {
  const res = await fetch(`${BASE_URL}/api/verify_qr`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId(), qr_data }),
  });
  return res.json();
};

// ── Admin ─────────────────────────────────────────────────────────

export const getAdminDashboard = async () => {
  const res = await fetch(`${BASE_URL}/api/get_admin_dashboard`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId() }),
  });
  return res.json();
};

export const getPendingUsers = async () => {
  const res = await fetch(`${BASE_URL}/api/get_pending_users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId() }),
  });
  return res.json();
};

export const approveUser = async (target_user_id: number) => {
  const res = await fetch(`${BASE_URL}/api/approve_user`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId(), target_user_id }),
  });
  return res.json();
};

export const rejectUser = async (target_user_id: number) => {
  const res = await fetch(`${BASE_URL}/api/reject_user`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId(), target_user_id }),
  });
  return res.json();
};

export const getAllUsers = async () => {
  const res = await fetch(`${BASE_URL}/api/get_all_users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId() }),
  });
  return res.json();
};

export const getAllQrCodes = async () => {
  const res = await fetch(`${BASE_URL}/api/get_all_qr_codes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId() }),
  });
  return res.json();
};

export const getActivityLogs = async () => {
  const res = await fetch(`${BASE_URL}/api/get_activity_logs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: getUserId() }),
  });
  return res.json();
};