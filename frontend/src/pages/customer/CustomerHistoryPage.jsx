import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';

const CustomerHistoryPage = () => {
  const [allocations, setAllocations] = useState([]);
  const [rents, setRents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const [allocRes, rentRes, payRes] = await Promise.all([
          api.get('/allocations/my'),
          api.get('/rent-records/my'),
          api.get('/payments/my'),
        ]);
        setAllocations(allocRes.data.data || []);
        setRents(rentRes.data.data || []);
        setPayments(payRes.data.data || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, [toast]);

  return (
    <div style={{ display: 'grid', gap: 26 }}>
      <div>
        <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>My Stay & Rent History</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Your personal bed allocations, monthly rent bills, and payment receipts at Nixon PG.
        </p>
      </div>

      <section>
        <h2 style={{ fontSize: '1.1rem', marginBottom: 10 }}>Bed Allocations</h2>
        <DataTable
          loading={loading}
          data={allocations}
          emptyTitle="No bed allocations yet"
          columns={[
            { key: 'room', label: 'Room', render: (a) => `Room ${a.roomId?.roomNumber || '-'}` },
            { key: 'bed', label: 'Bed', render: (a) => a.bedId?.bedLabel || '-' },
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
            {
              key: 'endDate',
              label: 'End Date',
              render: (a) => (a.endDate ? new Date(a.endDate).toLocaleDateString() : 'Active'),
            },
            { key: 'status', label: 'Status', render: (a) => <StatusBadge status={a.status} /> },
          ]}
        />
      </section>

      <section>
        <h2 style={{ fontSize: '1.1rem', marginBottom: 10 }}>My Monthly Rent Records</h2>
        <DataTable
          loading={loading}
          data={rents}
          emptyTitle="No rent records yet"
          columns={[
            {
              key: 'period',
              label: 'Billing Month',
              render: (r) => `${String(r.month).padStart(2, '0')}/${r.year}`,
            },
            {
              key: 'amountDue',
              label: 'Amount Due',
              render: (r) => `₹${Number(r.amountDue).toLocaleString('en-IN')}`,
            },
            {
              key: 'amountPaid',
              label: 'Paid',
              render: (r) => `₹${Number(r.amountPaid).toLocaleString('en-IN')}`,
            },
            {
              key: 'balance',
              label: 'Balance',
              render: (r) => `₹${Number(r.balance).toLocaleString('en-IN')}`,
            },
            {
              key: 'dueDate',
              label: 'Due Date',
              render: (r) => new Date(r.dueDate).toLocaleDateString(),
            },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      </section>

      <section>
        <h2 style={{ fontSize: '1.1rem', marginBottom: 10 }}>My Payment Receipts</h2>
        <DataTable
          loading={loading}
          data={payments}
          emptyTitle="No payments recorded yet"
          columns={[
            { key: 'receiptNumber', label: 'Receipt #', render: (p) => p.receiptNumber || '—' },
            {
              key: 'amount',
              label: 'Amount',
              render: (p) => `₹${Number(p.amount).toLocaleString('en-IN')}`,
            },
            { key: 'paymentMethod', label: 'Method' },
            { key: 'transactionReference', label: 'Reference', render: (p) => p.transactionReference || '—' },
            {
              key: 'paymentDate',
              label: 'Date',
              render: (p) => new Date(p.paymentDate).toLocaleDateString(),
            },
          ]}
        />
      </section>
    </div>
  );
};

export default CustomerHistoryPage;
