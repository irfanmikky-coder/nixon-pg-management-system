import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const CustomerBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const toast = useToast();

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/my');
      setBookings(res.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.patch(`/bookings/${cancelTarget._id}/cancel`);
      toast.success('Booking request cancelled');
      setCancelTarget(null);
      loadBookings();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const columns = [
    {
      key: 'room',
      label: 'Room',
      render: (r) => (
        <div>
          <strong>Room {r.roomId?.roomNumber}</strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {r.requestedSharingType}-Sharing • {r.requestedACType}
          </div>
        </div>
      ),
    },
    {
      key: 'preferredBed',
      label: 'Preferred Bed',
      render: (r) => r.preferredBedId?.bedLabel || 'Any Available',
    },
    {
      key: 'moveIn',
      label: 'Move-In Date',
      render: (r) => new Date(r.requestedMoveInDate).toLocaleDateString(),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <div>
          <StatusBadge status={r.status} />
          {r.rejectionReason && (
            <div style={{ fontSize: '0.78rem', color: 'var(--danger)', marginTop: 4 }}>
              Reason: {r.rejectionReason}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'submitted',
      label: 'Submitted On',
      render: (r) => new Date(r.createdAt).toLocaleDateString(),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) =>
        r.status === 'PENDING' ? (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setCancelTarget(r)}
          >
            Cancel
          </button>
        ) : (
          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>—</span>
        ),
    },
  ];

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="flex-between">
        <div>
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>My Booking Requests</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Track your requests submitted to Nixon PG Admin.
          </p>
        </div>
        <Link to="/customer/rooms" className="btn btn-primary btn-sm">
          New Room Request
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={bookings}
        loading={loading}
        emptyTitle="No booking requests found"
        emptyDescription="Browse available rooms in Nixon PG to submit your first booking request."
      />

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel Booking Request"
        message={`Are you sure you want to cancel your booking request for Room ${cancelTarget?.roomId?.roomNumber}?`}
        confirmLabel="Yes, Cancel Request"
      />
    </div>
  );
};

export default CustomerBookingsPage;
