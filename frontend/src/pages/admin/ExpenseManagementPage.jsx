import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import FormField from '../../components/common/FormField';

const CATEGORIES = ['ELECTRICITY', 'WATER', 'INTERNET', 'FOOD', 'CLEANING', 'REPAIRS', 'OTHER'];

const ExpenseManagementPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [voidTarget, setVoidTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    category: 'ELECTRICITY',
    description: '',
    amount: '',
    expenseDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'CASH',
  });
  const toast = useToast();

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = categoryFilter ? { category: categoryFilter, limit: 100 } : { limit: 100 };
      const res = await api.get('/expenses', { params });
      setExpenses(res.data.data?.items || []);
      setTotalAmount(res.data.data?.totalAmount || 0);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, toast]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      category: 'ELECTRICITY',
      description: '',
      amount: '',
      expenseDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'CASH',
    });
    setModalOpen(true);
  };

  const openEdit = (exp) => {
    setEditing(exp);
    setForm({
      category: exp.category,
      description: exp.description,
      amount: exp.amount,
      expenseDate: new Date(exp.expenseDate).toISOString().split('T')[0],
      paymentMethod: exp.paymentMethod || 'CASH',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (editing) {
        await api.put(`/expenses/${editing._id}`, payload);
        toast.success('Expense updated');
      } else {
        await api.post('/expenses', payload);
        toast.success('Expense recorded');
      }
      setModalOpen(false);
      loadExpenses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleVoid = async () => {
    if (!voidTarget) return;
    setSaving(true);
    try {
      await api.delete(`/expenses/${voidTarget._id}`);
      toast.success('Expense voided with audit history preserved');
      setVoidTarget(null);
      loadExpenses();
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
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Expense Management</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Total Filtered Expenses: <strong>₹{Number(totalAmount).toLocaleString('en-IN')}</strong>
          </p>
        </div>
        <div className="flex-center">
          <select
            className="form-select filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={15} /> Add Expense
          </button>
        </div>
      </div>

      <DataTable
        loading={loading}
        data={expenses}
        emptyTitle="No expenses recorded"
        columns={[
          { key: 'category', label: 'Category' },
          { key: 'description', label: 'Description' },
          { key: 'amount', label: 'Amount', render: (e) => `₹${Number(e.amount).toLocaleString('en-IN')}` },
          { key: 'paymentMethod', label: 'Method' },
          { key: 'date', label: 'Date', render: (e) => new Date(e.expenseDate).toLocaleDateString() },
          {
            key: 'actions',
            label: 'Actions',
            render: (e) => (
              <div className="flex-center">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(e)}>
                  <Pencil size={14} />
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setVoidTarget(e)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ),
          },
        ]}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Expense' : 'Record Expense'}>
        <form onSubmit={handleSave}>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <FormField label="Category" required>
              <select
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Amount (₹)" required>
              <input
                type="number"
                className="form-input"
                min={0}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </FormField>
          </div>
          <FormField label="Description" required>
            <textarea
              className="form-textarea"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </FormField>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <FormField label="Expense Date">
              <input
                type="date"
                className="form-input"
                value={form.expenseDate}
                onChange={(e) => setForm({ ...form, expenseDate: e.target.value })}
              />
            </FormField>
            <FormField label="Payment Method">
              <select
                className="form-select"
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              >
                <option value="CASH">CASH</option>
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">BANK_TRANSFER</option>
                <option value="OTHER">OTHER</option>
              </select>
            </FormField>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Expense'}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(voidTarget)}
        onClose={() => setVoidTarget(null)}
        onConfirm={handleVoid}
        loading={saving}
        title="Void Expense"
        message={`Void expense "${voidTarget?.description}"? The record will be excluded from totals while preserving audit history.`}
        confirmLabel="Void Expense"
      />
    </div>
  );
};

export default ExpenseManagementPage;
