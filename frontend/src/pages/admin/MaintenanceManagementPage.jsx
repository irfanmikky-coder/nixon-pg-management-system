import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormField from '../../components/common/FormField';

const MaintenanceManagementPage = () => {
  const [tasks, setTasks] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    roomId: '',
    title: '',
    description: '',
    category: 'PLUMBING',
    priority: 'MEDIUM',
    status: 'OPEN',
    expenseAmount: 0,
  });
  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter, limit: 100 } : { limit: 100 };
      const [mRes, rRes] = await Promise.all([
        api.get('/maintenance', { params }),
        api.get('/rooms', { params: { includeInactive: true, limit: 50 } }),
      ]);
      setTasks(mRes.data.data || []);
      setRooms(rRes.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      roomId: '',
      title: '',
      description: '',
      category: 'PLUMBING',
      priority: 'MEDIUM',
      status: 'OPEN',
      expenseAmount: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      roomId: t.roomId?._id || '',
      title: t.title,
      description: t.description || '',
      category: t.category,
      priority: t.priority,
      status: t.status,
      expenseAmount: t.expenseAmount || 0,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, expenseAmount: Number(form.expenseAmount) || 0 };
      if (editing) {
        await api.put(`/maintenance/${editing._id}`, payload);
        toast.success('Maintenance task updated');
      } else {
        await api.post('/maintenance', payload);
        toast.success('Maintenance task created');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.delete(`/maintenance/${deleteTarget._id}`);
      toast.success('Maintenance record deleted');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="flex-between">
        <div>
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Maintenance Tracker</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Log room repairs, priorities, costs, and track completion across Nixon PG.
          </p>
        </div>
        <div className="flex-center">
          <select
            className="form-select filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="OPEN">OPEN</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="COMPLETED">COMPLETED</option>
          </select>
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={15} /> Log Issue
          </button>
        </div>
      </div>

      <DataTable
        loading={loading}
        data={tasks}
        emptyTitle="No maintenance records"
        columns={[
          { key: 'title', label: 'Issue' },
          { key: 'room', label: 'Room', render: (t) => (t.roomId ? `Room ${t.roomId.roomNumber}` : 'Common Area') },
          { key: 'category', label: 'Category' },
          { key: 'priority', label: 'Priority', render: (t) => <StatusBadge status={t.priority} /> },
          { key: 'status', label: 'Status', render: (t) => <StatusBadge status={t.status} /> },
          { key: 'cost', label: 'Cost', render: (t) => `₹${Number(t.expenseAmount).toLocaleString('en-IN')}` },
          {
            key: 'actions',
            label: 'Actions',
            render: (t) => (
              <div className="flex-center">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(t)}>
                  <Pencil size={14} />
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(t)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ),
          },
        ]}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Update Maintenance' : 'Log Maintenance Issue'}>
        <form onSubmit={handleSave}>
          <FormField label="Title" required>
            <input
              type="text"
              className="form-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </FormField>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <FormField label="Room (Optional)">
              <select
                className="form-select"
                value={form.roomId}
                onChange={(e) => setForm({ ...form, roomId: e.target.value })}
              >
                <option value="">Common Building Area</option>
                {rooms.map((r) => (
                  <option key={r._id} value={r._id}>Room {r.roomNumber}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Category">
              <select
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="PLUMBING">PLUMBING</option>
                <option value="ELECTRICAL">ELECTRICAL</option>
                <option value="AC_REPAIR">AC_REPAIR</option>
                <option value="CARPENTRY">CARPENTRY</option>
                <option value="CLEANING">CLEANING</option>
                <option value="INTERNET">INTERNET</option>
                <option value="OTHER">OTHER</option>
              </select>
            </FormField>
            <FormField label="Priority">
              <select
                className="form-select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </FormField>
            <FormField label="Status">
              <select
                className="form-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="OPEN">OPEN</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </FormField>
          </div>
          <FormField label="Estimated / Actual Cost (₹)">
            <input
              type="number"
              className="form-input"
              min={0}
              value={form.expenseAmount}
              onChange={(e) => setForm({ ...form, expenseAmount: e.target.value })}
            />
          </FormField>
          <FormField label="Description">
            <textarea
              className="form-textarea"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </FormField>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Ticket'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Maintenance Record"
        message={`Delete maintenance record "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default MaintenanceManagementPage;
