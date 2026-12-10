const STATUS_VARIANTS = {
  AVAILABLE: 'badge-success',
  PAID: 'badge-success',
  APPROVED: 'badge-success',
  ACTIVE: 'badge-success',
  COMPLETED: 'badge-success',
  AC: 'badge-info',
  PARTIAL: 'badge-warning',
  PENDING: 'badge-warning',
  RESERVED: 'badge-info',
  IN_PROGRESS: 'badge-info',
  OPEN: 'badge-warning',
  OCCUPIED: 'badge-danger',
  FULL: 'badge-danger',
  OVERDUE: 'badge-danger',
  REJECTED: 'badge-danger',
  URGENT: 'badge-danger',
  HIGH: 'badge-danger',
  MAINTENANCE: 'badge-warning',
  MEDIUM: 'badge-warning',
  INACTIVE: 'badge-neutral',
  CANCELLED: 'badge-neutral',
  VACATED: 'badge-neutral',
  NON_AC: 'badge-neutral',
  LOW: 'badge-neutral',
};

const StatusBadge = ({ status }) => {
  const key = String(status || '').toUpperCase();
  const variant = STATUS_VARIANTS[key] || 'badge-neutral';
  return <span className={`badge ${variant}`}>{key.replace(/_/g, ' ')}</span>;
};

export default StatusBadge;
