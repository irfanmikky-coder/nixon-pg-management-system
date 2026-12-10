import { Inbox } from 'lucide-react';

const EmptyState = ({ title = 'No records found', description, action }) => (
  <div
    className="card"
    style={{
      textAlign: 'center',
      padding: '44px 20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 10,
    }}
  >
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: '50%',
        background: 'var(--bg-subtle)',
        display: 'grid',
        placeItems: 'center',
        color: 'var(--text-muted)',
      }}
    >
      <Inbox size={22} />
    </div>
    <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{title}</h3>
    {description && (
      <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: 420, fontSize: '0.9rem' }}>
        {description}
      </p>
    )}
    {action && <div style={{ marginTop: 8 }}>{action}</div>}
  </div>
);

export default EmptyState;
