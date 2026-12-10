import { useCallback, useEffect, useState } from 'react';
import { Plus, Receipt } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import FormField from '../../components/common/FormField';

const PaymentManagementPage = () => {
  const [payments, setPayments] = useState([]);
  const [unpaidRecords, setUnpaidRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [receiptModal, setReceiptModal] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    rentRecordId: '',
    amount: '',
    paymentMethod: 'CASH',
    transactionReference: '',
    notes: '',
  });
  const toast = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [payRes, rentRes] = await Promise.all([
        api.get('/payments', { params: { limit: 100 } }),
        api.get('/rent-records', { params: { limit: 150 } }),
      ]);
      setPayments(payRes.data.data || []);
      setUnpaidRecords((rentRes.data.data || []).filter((r) => r.balance > 0));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectRent = (rentId) => {
    const rec = unpaidRecords.find((r) => r._id === rentId);
    setForm((prev) => ({
      ...prev,
      rentRecordId: rentId,
      amount: rec ? rec.balance : '',
    }));
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/payments', {
        ...form,
        amount: Number(form.amount),
      });
      toast.success('Manual payment recorded and rent balance updated');
      setModalOpen(false);
      setForm({ rentRecordId: '', amount: '', paymentMethod: 'CASH', transactionReference: '', notes: '' });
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
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Payment Management</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Record full or partial resident payments (clearly marked as manually recorded) and issue receipts.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Record Payment
        </button>
      </div>

      <DataTable
        loading={loading}
        data={payments}
        emptyTitle="No payments recorded yet"
        columns={[
          { key: 'receiptNumber', label: 'Receipt #', render: (p) => <strong>{p.receiptNumber || '—'}</strong> },
          { key: 'student', label: 'Resident', render: (p) => p.studentId?.fullName || '-' },
          {
            key: 'period',
            label: 'Rent Month',
            render: (p) =>
              p.rentRecordId
                ? `${String(p.rentRecordId.month).padStart(2, '0')}/${p.rentRecordId.year}`
                : '-',
          },
          { key: 'amount', label: 'Amount', render: (p) => `₹${Number(p.amount).toLocaleString('en-IN')}` },
          {
            key: 'method',
            label: 'Method',
            render: (p) => `${p.paymentMethod} (Manual)`,
          },
          {
            key: 'paymentDate',
            label: 'Date',
            render: (p) => new Date(p.paymentDate).toLocaleDateString(),
          },
          {
            key: 'receipt',
            label: 'Receipt',
            render: (p) => (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReceiptModal(p)}>
                <Receipt size={14} /> View
              </button>
            ),
          },
        ]}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Record Manual Rent Payment">
        <form onSubmit={handleRecordPayment}>
          <FormField label="Select Unpaid / Partial Rent Record" required>
            <select
              className="form-select"
              value={form.rentRecordId}
              onChange={(e) => handleSelectRent(e.target.value)}
              required
            >
              <option value="">Choose rent bill</option>
              {unpaidRecords.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.studentId?.fullName} — {String(r.month).padStart(2, '0')}/{r.year} (Bal: ₹{r.balance})
                </option>
              ))}
            </select>
          </FormField>

          <div className="grid grid-2" style={{ gap: 12 }}>
            <FormField label="Payment Amount (₹)" required>
              <input
                type="number"
                className="form-input"
                min={1}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Payment Method" required>
              <select
                className="form-select"
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              >
                <option value="CASH">CASH</option>
                <option value="UPI">UPI (Manually Recorded)</option>
                <option value="BANK_TRANSFER">BANK_TRANSFER</option>
                <option value="OTHER">OTHER</option>
              </select>
            </FormField>
          </div>

          <FormField label="Transaction Reference">
            <input
              type="text"
              className="form-input"
              placeholder="e.g. UPI Ref / Cash Counter Slip"
              value={form.transactionReference}
              onChange={(e) => setForm({ ...form, transactionReference: e.target.value })}
            />
          </FormField>

          <FormField label="Notes">
            <textarea
              className="form-textarea"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </FormField>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Recording...' : 'Save Payment'}
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(receiptModal)}
        onClose={() => setReceiptModal(null)}
        title="Nixon PG — Payment Receipt"
      >
        {receiptModal && (
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ padding: 14, background: 'var(--bg-subtle)', borderRadius: 8 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Receipt Number</div>
              <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>{receiptModal.receiptNumber}</div>
            </div>
            <div className="flex-between"><span>Resident</span><strong>{receiptModal.studentId?.fullName}</strong></div>
            <div className="flex-between"><span>Amount Paid</span><strong>₹{Number(receiptModal.amount).toLocaleString('en-IN')}</strong></div>
            <div className="flex-between"><span>Method</span><strong>{receiptModal.paymentMethod} (Manually Recorded)</strong></div>
            <div className="flex-between"><span>Reference</span><strong>{receiptModal.transactionReference || 'N/A'}</strong></div>
            <div className="flex-between"><span>Date</span><strong>{new Date(receiptModal.paymentDate).toLocaleString()}</strong></div>
            <div className="flex-between"><span>Recorded By</span><strong>{receiptModal.recordedBy?.name || 'Admin'}</strong></div>
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
              Print Receipt
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PaymentManagementPage;
