import { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, Pencil } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';

const RentManagementPage = () => {
  const now = new Date();
  const [records, setRecords] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [genOpen, setGenOpen] = useState(false);
  const [genForm, setGenForm] = useState({
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    dueDay: 5,
    prorate: false,
  });

  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ amountDue: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const toast = useToast();

  const loadRent = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter, limit: 100 } : { limit: 100 };
      const res = await api.get('/rent-records', { params });
      setRecords(res.data.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadRent();
  }, [loadRent]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/rent-records/generate', {
        month: Number(genForm.month),
        year: Number(genForm.year),
        dueDay: Number(genForm.dueDay),
        prorate: genForm.prorate,
      });
      toast.success(res.data.message);
      setGenOpen(false);
      loadRent();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (rec) => {
    setEditTarget(rec);
    setEditForm({ amountDue: rec.amountDue, notes: rec.notes || '' });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/rent-records/${editTarget._id}`, {
        amountDue: Number(editForm.amountDue),
        notes: editForm.notes,
      });
      toast.success('Rent record adjusted');
      setEditTarget(null);
      loadRent();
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
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Rent Records</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Generate duplicate-safe monthly bills for active allocations and track balances.
          </p>
        </div>
        <div className="flex-center">
          <select
            className="form-select filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="PARTIAL">PARTIAL</option>
            <option value="PAID">PAID</option>
            <option value="OVERDUE">OVERDUE</option>
          </select>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setGenOpen(true)}>
            <CalendarPlus size={15} /> Generate Monthly Rent
          </button>
        </div>
      </div>

      <DataTable
        loading={loading}
        data={records}
        emptyTitle="No rent records found"
        columns={[
          {
            key: 'student',
            label: 'Resident',
            render: (r) => (
              <div>
                <strong>{r.studentId?.fullName}</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Room {r.allocationId?.roomId?.roomNumber || '-'} ({r.allocationId?.bedId?.bedLabel || '-'})
                </div>
              </div>
            ),
          },
          {
            key: 'period',
            label: 'Month',
            render: (r) => `${String(r.month).padStart(2, '0')}/${r.year}`,
          },
          { key: 'amountDue', label: 'Due', render: (r) => `₹${Number(r.amountDue).toLocaleString('en-IN')}` },
          { key: 'amountPaid', label: 'Paid', render: (r) => `₹${Number(r.amountPaid).toLocaleString('en-IN')}` },
          { key: 'balance', label: 'Balance', render: (r) => `₹${Number(r.balance).toLocaleString('en-IN')}` },
          { key: 'dueDate', label: 'Due Date', render: (r) => new Date(r.dueDate).toLocaleDateString() },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'actions',
            label: 'Adjust',
            render: (r) => (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(r)}>
                <Pencil size={14} />
              </button>
            ),
          },
        ]}
      />

      <Modal isOpen={genOpen} onClose={() => setGenOpen(false)} title="Generate Monthly Rent Bills">
        <form onSubmit={handleGenerate}>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <FormField label="Month (1-12)" required>
              <input
                type="number"
                className="form-input"
                min={1}
                max={12}
                value={genForm.month}
                onChange={(e) => setGenForm({ ...genForm, month: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Year" required>
              <input
                type="number"
                className="form-input"
                min={2020}
                max={2100}
                value={genForm.year}
                onChange={(e) => setGenForm({ ...genForm, year: e.target.value })}
                required
              />
            </FormField>
          </div>
          <FormField label="Due Day of Month (1-28)">
            <input
              type="number"
              className="form-input"
              min={1}
              max={28}
              value={genForm.dueDay}
              onChange={(e) => setGenForm({ ...genForm, dueDay: e.target.value })}
            />
          </FormField>
          <label className="flex-center" style={{ marginBottom: 16 }}>
            <input
              type="checkbox"
              checked={genForm.prorate}
              onChange={(e) => setGenForm({ ...genForm, prorate: e.target.checked })}
            />
            Prorate first month by joining date
          </label>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Generating...' : 'Generate Bills for Active Residents'}
          </button>
        </form>
      </Modal>

      <Modal isOpen={Boolean(editTarget)} onClose={() => setEditTarget(null)} title="Adjust Rent Record">
        <form onSubmit={handleUpdate}>
          <FormField label="Amount Due (₹)" required>
            <input
              type="number"
              className="form-input"
              min={editTarget?.amountPaid || 0}
              value={editForm.amountDue}
              onChange={(e) => setEditForm({ ...editForm, amountDue: e.target.value })}
              required
            />
          </FormField>
          <FormField label="Notes">
            <textarea
              className="form-textarea"
              rows={2}
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
            />
          </FormField>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Adjustment'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default RentManagementPage;
