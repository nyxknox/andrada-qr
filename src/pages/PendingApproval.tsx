import React, { useEffect, useState } from 'react';
import { useIonRouter } from '@ionic/react';

export const PendingApproval: React.FC = () => {
  const router = useIonRouter();
  const [registeredAt, setRegisteredAt] = useState('Just now');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (!raw) { 
      router.push('/login', 'root'); 
      return; 
    }
    
    const u = JSON.parse(raw);
    
    // 1. FIX: Normalize the role check (handles user_role, role, etc.)
    const role = (u.user_role || u.role || u.user_type || 'public').toLowerCase().trim();
    const isApproved = Number(u.approved) === 1 || u.status === 'approved';

    // 2. REDIRECT LOGIC: If you are admin OR approved, get out of this page
    if (role === 'admin') {
      router.push('/admin-dashboard', 'root');
      return;
    } 
    
    if (isApproved) {
      router.push('/dashboard', 'root');
      return;
    }

    if (u.created_at) {
      setRegisteredAt(new Date(u.created_at).toLocaleString('en-US', { 
        month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' 
      }));
    }
  }, [router]);

  const handleCheckStatus = async () => {
    setChecking(true);
    try {
      const raw = localStorage.getItem('user');
      if (!raw) return;
      const u = JSON.parse(raw);

      const res = await fetch('https://itservicesph.com/IT383/ANDRADA/Andrada/index.php/api/check_approval_status', {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: u.user_id }),
      });

      const data = await res.json();
      console.log('Status Check Response:', data);

      // 3. FIX: Handle the response data flexibly
      const role = (u.user_role || u.role || 'public').toLowerCase();
      const nowApproved = data.approved == 1 || data.status === 'approved';

      if (nowApproved || role === 'admin') {
        // Update local storage with the new approved status
        const updatedUser = { ...u, approved: 1, status: 'approved' };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        // Final Redirect
        router.push(role === 'admin' ? '/admin-dashboard' : '/dashboard', 'root');
      } else {
        alert('Your account is still pending approval. Please check back later.');
      }
    } catch (err) { 
      console.error(err);
      alert('Unable to check status. Please try again.'); 
    } finally { 
      setChecking(false); 
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f5f7', padding: '2rem 1rem' }}>
      <div style={{ width: '100%', maxWidth: 560, background: '#fff', borderRadius: 10, padding: '2.5rem 2rem', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,171,0,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
          <i className="mdi mdi-clock-alert-outline" style={{ fontSize: '2.5rem', color: '#e0a800' }} />
        </div>
        
        <h4 style={{ textAlign: 'center', fontWeight: 700, color: '#1F1F1F', marginBottom: '0.5rem' }}>Account Pending Approval</h4>
        <p style={{ textAlign: 'center', color: '#6c7383', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
          Thank you for registering with <strong>Andrada QR System</strong>!
        </p>

        <div style={{ background: '#fff3cd', borderRadius: 6, fontSize: '0.812rem', padding: '0.75rem 1rem', marginBottom: '1.5rem', border: '1px solid #ffeeba', color: '#856404' }}>
          <i className="mdi mdi-information-outline me-2" />Your account is under review. You'll receive access once an administrator approves it.
        </div>

        <p style={{ fontSize: '0.812rem', fontWeight: 700, color: '#1F1F1F', marginBottom: '0.75rem' }}>What happens next?</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '1.5rem' }}>
          {[
            { icon: 'mdi-account-check', color: '#28a745', t: '1. Review', s: 'Admin reviews it' },
            { icon: 'mdi-email-check', color: '#007bff', t: '2. Notify', s: "You're notified" },
            { icon: 'mdi-login', color: '#17a2b8', t: '3. Access', s: 'Start using' },
          ].map((s, i) => (
            <div key={i} style={{ background: '#f8f9fa', borderRadius: 8, padding: '10px', textAlign: 'center' }}>
              <i className={`mdi ${s.icon}`} style={{ fontSize: '1.5rem', color: s.color, display: 'block', marginBottom: '5px' }} />
              <div style={{ fontSize: '0.75rem', fontWeight: 700 }}>{s.t}</div>
              <div style={{ fontSize: '0.65rem', color: '#6c7383' }}>{s.s}</div>
            </div>
          ))}
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '1.5rem 0' }} />
        
        <p style={{ fontSize: '0.812rem', color: '#6c7383', textAlign: 'center', marginBottom: '1.25rem' }}>
          <i className="mdi mdi-clock-outline me-1" />Registered on: <strong>{registeredAt}</strong>
        </p>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <button onClick={() => { localStorage.removeItem('user'); router.push('/login', 'root'); }}
            style={{ padding: '0 20px', height: '40px', border: '1px solid #dc3545', color: '#dc3545', borderRadius: 5, background: 'none', cursor: 'pointer' }}>
            Logout
          </button>
          <button onClick={handleCheckStatus} disabled={checking}
            style={{ padding: '0 20px', height: '40px', background: '#1F3BB3', color: '#fff', border: 'none', borderRadius: 5, cursor: 'pointer', fontWeight: 600 }}>
            {checking ? 'Checking...' : 'Check Status'}
          </button>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#aab2bd', margin: 0 }}>
          Need help? Contact <a href="mailto:admin@andrada.com" style={{ color: '#1F3BB3', textDecoration: 'none' }}>admin@andrada.com</a>
        </p>
      </div>
    </div>
  );
};

export default PendingApproval;