import { useEffect, useState } from 'react';
import {
  Building2,
  BedDouble,
  Users,
  CheckCircle2,
  DoorClosed,
  Percent,
  IndianRupee,
  Wallet,
  AlertCircle,
  Receipt,
  ClipboardList,
  Wrench,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api, { getErrorMessage } from '../../services/api';
import DashboardCard from '../../components/common/DashboardCard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

const PIE_COLORS = ['#0f766e', '#0284c7', '#d97706', '#dc2626'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await api.get('/dashboard/admin');
        setData(res.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <LoadingSkeleton rows={6} height={70} />;
  if (error) return <div className="card" style={{ color: 'var(--danger)' }}>{error}</div>;
  if (!data) return null;

  const { cards, charts } = data;
  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div>
        <h1 style={{ marginBottom: 4, fontSize: '1.5rem' }}>Nixon PG Admin Dashboard</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Real-time building occupancy, rent collection, expenses, and operational metrics.
        </p>
      </div>

      <div className="grid grid-4">
        <DashboardCard label="Total Floors" value={cards.totalFloors} icon={Building2} />
        <DashboardCard label="Total Rooms" value={cards.totalRooms} subtext={`${cards.fullRooms} rooms full`} icon={DoorClosed} />
        <DashboardCard label="Total Beds" value={cards.totalBeds} icon={BedDouble} />
        <DashboardCard label="Occupied Beds" value={cards.occupiedBeds} icon={Users} accentColor="var(--info)" />
        <DashboardCard label="Available Beds" value={cards.availableBeds} icon={CheckCircle2} accentColor="var(--success)" />
        <DashboardCard label="Reserved Beds" value={cards.reservedBeds} icon={BedDouble} />
        <DashboardCard label="Full Rooms" value={cards.fullRooms} subtext={`${cards.availableRooms} rooms available`} icon={DoorClosed} />
        <DashboardCard label="Occupancy Rate" value={`${cards.occupancyPercentage}%`} icon={Percent} accentColor="var(--brand-primary)" />
        <DashboardCard label="Expected Monthly Rent" value={fmt(cards.expectedMonthlyRent)} icon={IndianRupee} />
        <DashboardCard label="Collected Rent (Total)" value={fmt(cards.collectedRent)} icon={Wallet} accentColor="var(--success)" />
        <DashboardCard label="Pending Rent (Total)" value={fmt(cards.pendingRent)} icon={AlertCircle} accentColor="var(--warning)" />
        <DashboardCard label="Monthly Expenses" value={fmt(cards.monthlyExpenses)} icon={Receipt} accentColor="var(--danger)" />
        <DashboardCard label="Pending Bookings" value={cards.pendingBookingsCount} icon={ClipboardList} />
        <DashboardCard label="Open Maintenance" value={cards.openMaintenanceCount} icon={Wrench} />
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h3 style={{ fontSize: '1.02rem', marginBottom: 14 }}>Monthly Revenue vs Expenses</h3>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={charts.monthlyFinance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" name="Revenue (₹)" fill="#0f766e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses (₹)" fill="#dc2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.02rem', marginBottom: 14 }}>Occupancy by Floor</h3>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={charts.occupancyByFloor}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="floorName" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="occupiedBeds" name="Occupied" stackId="a" fill="#0f766e" />
                <Bar dataKey="availableBeds" name="Available" stackId="a" fill="#cbd5e1" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.02rem', marginBottom: 14 }}>AC vs Non-AC Occupancy</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={charts.acVsNonAc}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="occupiedBeds" name="Occupied Beds" fill="#0284c7" />
                <Bar dataKey="availableBeds" name="Available Beds" fill="#99f6e4" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1.02rem', marginBottom: 14 }}>Sharing Type & Payment Status</h3>
          <div className="grid grid-2" style={{ gap: 10 }}>
            <div style={{ width: '100%', minWidth: 0, height: 240 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={charts.sharingDistribution}
                    dataKey="totalBeds"
                    nameKey="sharing"
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    label
                  >
                    {charts.sharingDistribution.map((entry, idx) => (
                      <Cell key={entry.sharing} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ width: '100%', minWidth: 0, height: 240 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={charts.paymentStatus}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    label
                  >
                    {charts.paymentStatus.map((entry, idx) => (
                      <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
