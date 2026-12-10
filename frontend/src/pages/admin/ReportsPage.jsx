import { useEffect, useState } from 'react';
import { Printer, Download } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

const ReportsPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const loadReports = async () => {
      try {
        const res = await api.get('/dashboard/admin');
        setDashboard(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadReports();
  }, [toast]);

  const exportCsv = () => {
    if (!dashboard) return;
    const rows = [
      ['Floor', 'Total Beds', 'Occupied Beds', 'Available Beds'],
      ...dashboard.charts.occupancyByFloor.map((f) => [
        f.floorName,
        f.totalBeds,
        f.occupiedBeds,
        f.availableBeds,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nixon-pg-occupancy-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSkeleton rows={5} height={50} />;
  if (!dashboard) return null;

  const { cards, charts } = dashboard;
  const netMonthly = (cards.monthlyRevenue || 0) - (cards.monthlyExpenses || 0);

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div className="flex-between">
        <div>
          <h1 style={{ marginBottom: 4, fontSize: '1.45rem' }}>Owner Reports & Summary</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Confidential Nixon PG occupancy and financial summary for owner review.
          </p>
        </div>
        <div className="flex-center">
          <button type="button" className="btn btn-secondary btn-sm" onClick={exportCsv}>
            <Download size={15} /> Export Floor CSV
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
            <Printer size={15} /> Print Report
          </button>
        </div>
      </div>

      <div className="grid grid-3">
        <div className="card">
          <div className="stat-label">Building Occupancy</div>
          <div className="stat-value">{cards.occupancyPercentage}%</div>
          <div className="stat-sub">
            {cards.occupiedBeds} occupied / {cards.totalBeds} total beds
          </div>
        </div>
        <div className="card">
          <div className="stat-label">This Month Revenue vs Expenses</div>
          <div className="stat-value" style={{ color: netMonthly >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            ₹{Number(netMonthly).toLocaleString('en-IN')}
          </div>
          <div className="stat-sub">
            Revenue ₹{Number(cards.monthlyRevenue).toLocaleString('en-IN')} − Expenses ₹
            {Number(cards.monthlyExpenses).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="card">
          <div className="stat-label">Outstanding Rent Balance</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>
            ₹{Number(cards.pendingRent).toLocaleString('en-IN')}
          </div>
          <div className="stat-sub">Across all pending/partial/overdue rent records</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.1rem', marginBottom: 12 }}>Floor-Wise Occupancy Breakdown</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Floor</th>
                <th>Total Beds</th>
                <th>Occupied</th>
                <th>Available</th>
                <th>Occupancy %</th>
              </tr>
            </thead>
            <tbody>
              {charts.occupancyByFloor.map((f) => {
                const pct = f.totalBeds > 0 ? ((f.occupiedBeds / f.totalBeds) * 100).toFixed(1) : '0.0';
                return (
                  <tr key={f.floorNumber}>
                    <td>{f.floorName}</td>
                    <td>{f.totalBeds}</td>
                    <td>{f.occupiedBeds}</td>
                    <td>{f.availableBeds}</td>
                    <td>{pct}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
