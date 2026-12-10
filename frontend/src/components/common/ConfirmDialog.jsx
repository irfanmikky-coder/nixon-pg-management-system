import Modal from './Modal';

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  danger = true,
  loading = false,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth={440}>
    <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>{message}</p>
    <div className="flex" style={{ justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
      <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
        Cancel
      </button>
      <button
        type="button"
        className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
        onClick={onConfirm}
        disabled={loading}
      >
        {loading ? 'Processing...' : confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
