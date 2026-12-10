import { useCallback, useEffect, useState } from 'react';
import { Plus, DoorOpen } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormField from '../../components/common/FormField';

const AllocationManagementPage = () => {
  const [allocations, setAllocations] = useState([]);
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [beds, setBeds] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ACTIVE');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [vacateTarget, setVacateTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    studentId: '',
    roomId: '',
    bedId: '',
    monthlyRent: '',
    securityDeposit: 10000,
    startDate: new Date().toISOString().split('T')[0],
  });

  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter, limit: 100 } : { limit: 100 };
      const [allocRes, studRes, roomRes] = await Promise.all([
        api.get('/allocations', { params }),
        api.get('/customers', { params: { isActive: true, limit: 200 } }),
        api.get('/rooms', { params: { availableOnly: true, limit: 50 } }),
      ]);
      setAllocations(allocRes.data.data || []);
      setStudents(studRes.data.data || []);
      setRooms(roomRes.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRoomSelect = async (roomId) => {
    const selectedRoom = rooms.find((r) => r._id === roomId);
    setForm((prev) => ({
      ...prev,
      roomId,
      bedId: '',
      monthlyRent: selectedRoom ? selectedRoom.rentPerBed : prev.monthlyRent,
    }));
    if (!roomId) {
      setBeds([]);
      return;
    }
    try {
      const res = await api.get(`/rooms/${roomId}/beds`);
      const avail = (res.data.data || []).filter((b) => b.status === 'AVAILABLE');
      setBeds(avail);
      if (avail.length > 0) {
        setForm((prev) => ({ ...prev, bedId: avail[0]._id }));
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/allocations', {
        ...form,
        monthlyRent: Number(form.monthlyRent),
        securityDeposit: Number(form.securityDeposit) || 0,
      });
      toast.success('Bed allocated successfully');
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleVacate = async () => {
    if (!vacateTarget) return;
    setSaving(true);
    try {
      await api.patch(`/allocations/${vacateTarget._id}/vacate`, {});
      toast.success('Bed vacated and returned to available inventory');
      setVacateTarget(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const unallocatedStudents = students.filter((s) => !s.activeAllocation);

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="flex-between">
        <div>
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Bed Allocations</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Directly allocate beds to registered residents or process bed vacating.
          </p>
        </div>
        <div className="flex-center">
          <select
            className="form-select filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All History</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="VACATED">VACATED</option>
          </select>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
            <Plus size={15} /> Allocate Bed
          </button>
        </div>
      </div>

      <DataTable
        loading={loading}
        data={allocations}
        emptyTitle="No allocation records found"
        columns={[
          {
            key: 'student',
            label: 'Resident',
            render: (a) => (
              <div>
                <strong>{a.studentId?.fullName}</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{a.studentId?.phone}</div>
              </div>
            ),
          },
          { key: 'room', label: 'Room', render: (a) => `Room ${a.roomId?.roomNumber}` },
          { key: 'bed', label: 'Bed', render: (a) => a.bedId?.bedLabel },
          {
            key: 'rent',
            label: 'Monthly Rent',
            render: (a) => `₹${Number(a.monthlyRent).toLocaleString('en-IN')}`,
          },
          {
            key: 'startDate',
            label: 'Start Date',
            render: (a) => new Date(a.startDate).toLocaleDateString(),
          },
          { key: 'status', label: 'Status', render: (a) => <StatusBadge status={a.status} /> },
          {
            key: 'actions',
            label: 'Actions',
            render: (a) =>
              a.status === 'ACTIVE' ? (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => setVacateTarget(a)}
                >
                  <DoorOpen size={14} /> Vacate
                </button>
              ) : (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  Vacated {a.endDate ? new Date(a.endDate).toLocaleDateString() : ''}
                </span>
              ),
          },
        ]}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Allocate Bed to Resident">
        <form onSubmit={handleCreate}>
          <FormField label="Resident / Student" required>
            <select
              className="form-select"
              value={form.studentId}
              onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              required
            >
              <option value="">Select unallocated resident</option>
              {unallocatedStudents.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.fullName} ({s.phone})
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Available Room" required>
            <select
              className="form-select"
              value={form.roomId}
              onChange={(e) => handleRoomSelect(e.target.value)}
              required
            >
              <option value="">Select room with available beds</option>
              {rooms.map((r) => (
                <option key={r._id} value={r._id}>
                  Room {r.roomNumber} ({r.airConditioning}, {r.availableBeds} beds free — ₹{r.rentPerBed})
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Available Bed" required>
            <select
              className="form-select"
              value={form.bedId}
              onChange={(e) => setForm({ ...form, bedId: e.target.value })}
              required
            >
              <option value="">Select bed</option>
              {beds.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.bedLabel}
                </option>
              ))}
            </select>
          </FormField>

          <div className="grid grid-2" style={{ gap: 12 }}>
            <FormField label="Monthly Rent (₹)" required>
              <input
                type="number"
                className="form-input"
                value={form.monthlyRent}
                onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Security Deposit (₹)">
              <input
                type="number"
                className="form-input"
                value={form.securityDeposit}
                onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })}
              />
            </FormField>
          </div>

          <FormField label="Start Date" required>
            <input
              type="date"
              className="form-input"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              required
            />
          </FormField>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Allocating...' : 'Confirm Bed Allocation'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(vacateTarget)}
        onClose={() => setVacateTarget(null)}
        onConfirm={handleVacate}
        loading={saving}
        title="Vacate Bed Allocation"
        message={`Vacate ${vacateTarget?.studentId?.fullName} from Room ${vacateTarget?.roomId?.roomNumber} (${vacateTarget?.bedId?.bedLabel})?`}
        confirmLabel="Confirm Vacate"
      />
    </div>
  );
};

export default AllocationManagementPage;
