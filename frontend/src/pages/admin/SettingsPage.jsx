import { useAuth } from '../../context/AuthContext';

const SettingsPage = () => {
  const { user } = useAuth();

  return (
    <div style={{ display: 'grid', gap: 20, maxWidth: 720 }}>
      <div>
        <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Nixon PG System Settings</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Property configuration and active Admin account overview.
        </p>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.1rem', marginBottom: 12 }}>Property Identity</h2>
        <div style={{ display: 'grid', gap: 8 }}>
          <div className="flex-between"><span>Property Name</span><strong>Nixon PG (Single Building)</strong></div>
          <div className="flex-between"><span>Configured Floors</span><strong>5 Floors</strong></div>
          <div className="flex-between"><span>Configured Rooms</span><strong>25 Rooms (5 per floor)</strong></div>
          <div className="flex-between"><span>Total Capacity</span><strong>80 Beds (16 per floor)</strong></div>
          <div className="flex-between"><span>Application Roles</span><strong>ADMIN, CUSTOMER</strong></div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.1rem', marginBottom: 12 }}>Signed-In Admin Account</h2>
        <div style={{ display: 'grid', gap: 8 }}>
          <div className="flex-between"><span>Name</span><strong>{user?.name}</strong></div>
          <div className="flex-between"><span>Email</span><strong>{user?.email}</strong></div>
          <div className="flex-between"><span>Role</span><strong>{user?.role}</strong></div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
