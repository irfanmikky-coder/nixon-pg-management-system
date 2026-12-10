import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormField from '../../components/common/FormField';

const FloorManagementPage = () => {
  const [floors, setFloors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ floorNumber: '', floorName: '', description: '', isActive: true });
  const toast = useToast();

  const loadFloors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/floors');
      setFloors(res.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadFloors();
  }, [loadFloors]);

  const openCreate = () => {
    setEditing(null);
    setForm({ floorNumber: floors.length + 1, floorName: '', description: '', isActive: true });
    setModalOpen(true);
  };

  const openEdit = (floor) => {
    setEditing(floor);
    setForm({
      floorNumber: floor.floorNumber,
      floorName: floor.floorName,
      description: floor.description || '',
      isActive: floor.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, floorNumber: Number(form.floorNumber) };
      if (editing) {
        await api.put(`/floors/${editing._id}`, payload);
        toast.success('Floor updated successfully');
      } else {
        await api.post('/floors', payload);
        toast.success('Floor created successfully');
      }
      setModalOpen(false);
      loadFloors();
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
      await api.delete(`/floors/${deleteTarget._id}`);
      toast.success('Floor deleted');
      setDeleteTarget(null);
      loadFloors();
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
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Floor Management</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Configure Nixon PG floors and view room/bed capacity per floor.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
          <Plus size={15} /> Add Floor
        </button>
      </div>

      <DataTable
        loading={loading}
        data={floors}
        emptyTitle="No floors configured"
        columns={[
          { key: 'floorNumber', label: 'Floor #' },
          { key: 'floorName', label: 'Floor Name' },
          { key: 'roomCount', label: 'Rooms' },
          { key: 'totalBeds', label: 'Total Beds' },
          { key: 'occupiedBeds', label: 'Occupied' },
          { key: 'availableBeds', label: 'Available' },
          {
            key: 'isActive',
            label: 'Status',
            render: (f) => <StatusBadge status={f.isActive ? 'ACTIVE' : 'INACTIVE'} />,
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (f) => (
              <div className="flex-center">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(f)}>
                  <Pencil size={14} />
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(f)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ),
          },
        ]}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Floor' : 'Add Floor'}>
        <form onSubmit={handleSave}>
          <FormField label="Floor Number" required>
            <input
              type="number"
              className="form-input"
              min={1}
              max={20}
              value={form.floorNumber}
              onChange={(e) => setForm({ ...form, floorNumber: e.target.value })}
              required
            />
          </FormField>
          <FormField label="Floor Name" required>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. First Floor"
              value={form.floorName}
              onChange={(e) => setForm({ ...form, floorName: e.target.value })}
              required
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
          <label className="flex-center" style={{ marginBottom: 16 }}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Floor Active
          </label>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Floor'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete Floor"
        message={`Delete ${deleteTarget?.floorName}? Floors containing rooms cannot be deleted.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default FloorManagementPage;
