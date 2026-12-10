import { useCallback, useEffect, useState } from 'react';
import { Pencil } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';

const BedManagementPage = () => {
  const [beds, setBeds] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ bedLabel: '', status: 'AVAILABLE' });
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const loadBeds = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const res = await api.get('/beds', { params });
      setBeds(res.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadBeds();
  }, [loadBeds]);

  const openEdit = (bed) => {
    setEditing(bed);
    setForm({ bedLabel: bed.bedLabel, status: bed.status });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/beds/${editing._id}`, form);
      toast.success('Bed updated successfully');
      setEditing(null);
      loadBeds();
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
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Bed Management (80 Beds)</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Inspect every bed across Nixon PG rooms and toggle maintenance/reserved states.
          </p>
        </div>
        <select
          className="form-select filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="AVAILABLE">AVAILABLE</option>
          <option value="OCCUPIED">OCCUPIED</option>
          <option value="RESERVED">RESERVED</option>
          <option value="MAINTENANCE">MAINTENANCE</option>
        </select>
      </div>

      <DataTable
        loading={loading}
        data={beds}
        emptyTitle="No beds found"
        columns={[
          { key: 'bedLabel', label: 'Bed Label' },
          { key: 'room', label: 'Room #', render: (b) => b.roomId?.roomNumber || '-' },
          { key: 'sharing', label: 'Sharing', render: (b) => `${b.roomId?.sharingType || '-'}-Sharing` },
          { key: 'ac', label: 'AC', render: (b) => b.roomId?.airConditioning || '-' },
          { key: 'status', label: 'Status', render: (b) => <StatusBadge status={b.status} /> },
          {
            key: 'actions',
            label: 'Edit',
            render: (b) => (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(b)}>
                <Pencil size={14} /> Edit
              </button>
            ),
          },
        ]}
      />

      <Modal isOpen={Boolean(editing)} onClose={() => setEditing(null)} title={`Edit Bed ${editing?.bedLabel}`}>
        <form onSubmit={handleSave}>
          <FormField label="Bed Label" required>
            <input
              type="text"
              className="form-input"
              value={form.bedLabel}
              onChange={(e) => setForm({ ...form, bedLabel: e.target.value })}
              required
            />
          </FormField>
          <FormField label="Status">
            <select
              className="form-select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="RESERVED">RESERVED</option>
              <option value="MAINTENANCE">MAINTENANCE</option>
            </select>
          </FormField>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Update Bed'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default BedManagementPage;
