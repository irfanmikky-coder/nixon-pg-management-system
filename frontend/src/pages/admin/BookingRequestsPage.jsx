import { useCallback, useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';

const BookingRequestsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [loading, setLoading] = useState(true);

  const [approveTarget, setApproveTarget] = useState(null);
  const [roomBeds, setRoomBeds] = useState([]);
  const [selectedBedId, setSelectedBedId] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState(10000);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter, limit: 50 } : { limit: 50 };
      const res = await api.get('/bookings', { params });
      setBookings(res.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const openApproveModal = async (booking) => {
    setApproveTarget(booking);
    setSelectedBedId(booking.preferredBedId?._id || '');
    try {
      const res = await api.get(`/rooms/${booking.roomId._id}/beds`);
      const avail = (res.data.data || []).filter((b) => b.status === 'AVAILABLE');
      setRoomBeds(avail);
      if (!booking.preferredBedId && avail.length > 0) {
        setSelectedBedId(avail[0]._id);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleApprove = async (e) => {
    e.preventDefault();
    if (!approveTarget) return;
    setSubmitting(true);
    try {
      await api.patch(`/bookings/${approveTarget._id}/approve`, {
        bedId: selectedBedId,
        securityDeposit: Number(securityDeposit) || 0,
      });
      toast.success('Booking approved and bed allocated!');
      setApproveTarget(null);
      loadBookings();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setSubmitting(true);
    try {
      await api.patch(`/bookings/${rejectTarget._id}/reject`, { rejectionReason });
      toast.success('Booking request rejected');
      setRejectTarget(null);
      setRejectionReason('');
      loadBookings();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="flex-between">
        <div>
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Booking Requests</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Review customer booking requests and allocate available beds atomically.
          </p>
        </div>
        <select
          className="form-select filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>

      <DataTable
        loading={loading}
        data={bookings}
        emptyTitle="No booking requests found"
        columns={[
          {
            key: 'customer',
            label: 'Customer',
            render: (b) => (
              <div>
                <strong>{b.customerId?.name}</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {b.customerId?.phone} • {b.customerId?.email}
                </div>
              </div>
            ),
          },
          {
            key: 'room',
            label: 'Requested Room',
            render: (b) => (
              <div>
                <strong>Room {b.roomId?.roomNumber}</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {b.requestedSharingType}-Sharing • {b.requestedACType}
                </div>
              </div>
            ),
          },
          {
            key: 'preferredBed',
            label: 'Preferred Bed',
            render: (b) => b.preferredBedId?.bedLabel || 'Any Available',
          },
          {
            key: 'moveIn',
            label: 'Move-In',
            render: (b) => new Date(b.requestedMoveInDate).toLocaleDateString(),
          },
          { key: 'status', label: 'Status', render: (b) => <StatusBadge status={b.status} /> },
          {
            key: 'actions',
            label: 'Review Actions',
            render: (b) =>
              b.status === 'PENDING' ? (
                <div className="flex-center">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => openApproveModal(b)}
                  >
                    <Check size={14} /> Approve
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setRejectTarget(b)}
                  >
                    <X size={14} /> Reject
                  </button>
                </div>
              ) : (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Reviewed</span>
              ),
          },
        ]}
      />

      <Modal
        isOpen={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        title={`Approve & Allocate Room ${approveTarget?.roomId?.roomNumber}`}
      >
        <form onSubmit={handleApprove}>
          <p style={{ marginTop: 0, color: 'var(--text-secondary)' }}>
            Applicant: <strong>{approveTarget?.customerId?.name}</strong> ({approveTarget?.customerId?.phone})
          </p>
          <FormField label="Assign Available Bed" required>
            <select
              className="form-select"
              value={selectedBedId}
              onChange={(e) => setSelectedBedId(e.target.value)}
              required
            >
              <option value="">Select available bed</option>
              {roomBeds.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.bedLabel} (Bed #{b.bedNumber})
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Security Deposit (₹)">
            <input
              type="number"
              className="form-input"
              min={0}
              value={securityDeposit}
              onChange={(e) => setSecurityDeposit(e.target.value)}
            />
          </FormField>
          <button type="submit" className="btn btn-primary" disabled={submitting || !selectedBedId}>
            {submitting ? 'Allocating...' : 'Confirm Approval & Allocate Bed'}
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Booking Request"
      >
        <form onSubmit={handleReject}>
          <FormField label="Rejection Reason" required>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="Explain why this request was rejected..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              required
            />
          </FormField>
          <button type="submit" className="btn btn-danger" disabled={submitting}>
            {submitting ? 'Rejecting...' : 'Reject Request'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default BookingRequestsPage;
