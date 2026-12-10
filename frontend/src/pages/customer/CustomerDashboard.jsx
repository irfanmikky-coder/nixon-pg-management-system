import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Building2, CheckCircle2, DoorClosed, Snowflake, Fan, ArrowRight } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import DashboardCard from '../../components/common/DashboardCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';

const CustomerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await api.get('/dashboard/customer');
        setData(res.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <LoadingSkeleton rows={6} height={60} />;
  if (error) return <div className="card" style={{ color: 'var(--danger)' }}>{error}</div>;
  if (!data) return null;

  const { pgInfo, bookingRequests, activeAllocation } = data;

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div className="flex-between">
        <div>
          <h1 style={{ marginBottom: 4, fontSize: '1.5rem' }}>Nixon PG Availability & My Status</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Live room and bed availability across Nixon PG ({pgInfo.totalFloors} floors).
          </p>
        </div>
        <Link to="/customer/rooms" className="btn btn-primary">
          Browse Rooms & Request Bed <ArrowRight size={15} />
        </Link>
      </div>

      <div className="grid grid-4">
        <DashboardCard
          label="Available Rooms"
          value={pgInfo.availableRooms}
          subtext={`Out of ${pgInfo.totalRooms} rooms`}
          icon={Building2}
        />
        <DashboardCard
          label="Available Beds"
          value={pgInfo.availableBeds}
          subtext={`Out of ${pgInfo.totalBeds} total beds`}
          icon={BedDouble}
          accentColor="var(--success)"
        />
        <DashboardCard
          label="Full Rooms"
          value={pgInfo.fullRooms}
          subtext="Currently 100% occupied"
          icon={DoorClosed}
        />
        <DashboardCard
          label="AC Rooms Available"
          value={pgInfo.availableAcRooms}
          subtext={`${pgInfo.availableAcBeds} AC beds open`}
          icon={Snowflake}
        />
        <DashboardCard
          label="Non-AC Rooms Available"
          value={pgInfo.availableNonAcRooms}
          subtext={`${pgInfo.availableNonAcBeds} Non-AC beds open`}
          icon={Fan}
        />
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: 12 }}>My Active Allocation</h2>
          {activeAllocation ? (
            <div style={{ display: 'grid', gap: 8 }}>
              <div className="flex-between">
                <span>Room Number</span>
                <strong>Room {activeAllocation.roomId?.roomNumber}</strong>
              </div>
              <div className="flex-between">
                <span>Assigned Bed</span>
                <strong>{activeAllocation.bedId?.bedLabel}</strong>
              </div>
              <div className="flex-between">
                <span>Type</span>
                <strong>
                  {activeAllocation.roomId?.sharingType}-Sharing ({activeAllocation.roomId?.airConditioning})
                </strong>
              </div>
              <div className="flex-between">
                <span>Monthly Rent</span>
                <strong>₹{Number(activeAllocation.monthlyRent).toLocaleString('en-IN')}</strong>
              </div>
              <div className="flex-between">
                <span>Status</span>
                <StatusBadge status={activeAllocation.status} />
              </div>
            </div>
          ) : (
            <EmptyState
              title="No active bed allocation yet"
              description="Browse available rooms and submit a booking request for Nixon PG Admin approval."
              action={
                <Link to="/customer/rooms" className="btn btn-primary btn-sm">
                  Find a Room
                </Link>
              }
            />
          )}
        </div>

        <div className="card">
          <div className="flex-between" style={{ marginBottom: 12 }}>
            <h2 style={{ fontSize: '1.1rem', margin: 0 }}>Recent Booking Requests</h2>
            <Link to="/customer/bookings" style={{ fontSize: '0.85rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
              View All
            </Link>
          </div>
          {bookingRequests.length === 0 ? (
            <EmptyState
              title="No booking requests submitted"
              description="When you request a bed, you can track PENDING, APPROVED, or REJECTED status here."
            />
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {bookingRequests.slice(0, 4).map((req) => (
                <div
                  key={req._id}
                  style={{
                    padding: 12,
                    border: '1px solid var(--border-color)',
                    borderRadius: 8,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      Room {req.roomId?.roomNumber || '-'} ({req.requestedACType}, {req.requestedSharingType}-Sharing)
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Move-in: {new Date(req.requestedMoveInDate).toLocaleDateString()}
                      {req.preferredBedId ? ` • Preferred: ${req.preferredBedId.bedLabel}` : ''}
                    </div>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
