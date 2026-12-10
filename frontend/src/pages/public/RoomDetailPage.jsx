import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BedDouble, Calendar, CheckCircle2, Snowflake, Fan, Layers } from 'lucide-react';
import api, { getAssetUrl, getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import FormField from '../../components/common/FormField';

const RoomDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [preferredBedId, setPreferredBedId] = useState('');
  const [requestedMoveInDate, setRequestedMoveInDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadRoom = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/rooms/${id}`);
        setRoom(res.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadRoom();
  }, [id]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!requestedMoveInDate) {
      toast.error('Please select your preferred move-in date');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/bookings', {
        roomId: room._id,
        preferredBedId: preferredBedId || null,
        requestedMoveInDate,
        message,
      });
      toast.success('Booking request submitted! Track its status in My Booking Requests.');
      navigate('/customer/bookings');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <LoadingSkeleton rows={5} height={70} />
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="container section">
        <div className="card" style={{ color: 'var(--danger)' }}>{error || 'Room not found'}</div>
      </div>
    );
  }

  const availableBedsList = (room.beds || []).filter((b) => b.status === 'AVAILABLE');
  const canRequest = room.availabilityStatus === 'AVAILABLE' && room.availableBeds > 0;

  return (
    <div className="container section">
      <Link to={user?.role === 'CUSTOMER' ? '/customer/rooms' : '/rooms'} className="btn btn-secondary btn-sm" style={{ marginBottom: 18 }}>
        <ArrowLeft size={15} /> Back to Rooms
      </Link>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          {room.images && room.images.length > 0 ? (
            <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
              <img
                src={getAssetUrl(room.images[0])}
                alt={`Room ${room.roomNumber}`}
                style={{ width: '100%', height: 280, objectFit: 'cover', borderRadius: 8 }}
              />
              {room.images.length > 1 && (
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
                  {room.images.slice(1).map((img) => (
                    <img
                      key={img}
                      src={getAssetUrl(img)}
                      alt={`Room ${room.roomNumber}`}
                      style={{ width: 96, height: 68, objectFit: 'cover', borderRadius: 6 }}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="room-card-img" style={{ height: 220 }}>
              <div style={{ textAlign: 'center' }}>
                <BedDouble size={48} style={{ margin: '0 auto 8px' }} />
                <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>Nixon PG • Room {room.roomNumber}</div>
              </div>
            </div>
          )}

          <div className="flex-between" style={{ marginBottom: 12 }}>
            <h1 style={{ margin: 0, fontSize: '1.6rem' }}>Room {room.roomNumber}</h1>
            <StatusBadge status={room.availabilityStatus} />
          </div>

          <div className="flex-center" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            <span className="badge badge-neutral">
              <Layers size={12} /> {room.floorId?.floorName || `Floor ${room.floorId?.floorNumber}`}
            </span>
            <span className={`badge ${room.airConditioning === 'AC' ? 'badge-info' : 'badge-neutral'}`}>
              {room.airConditioning === 'AC' ? <Snowflake size={12} /> : <Fan size={12} />}
              {room.airConditioning === 'AC' ? 'AC Room' : 'Non-AC Room'}
            </span>
            <span className="badge badge-neutral">{room.sharingType} Sharing</span>
          </div>

          <p style={{ color: 'var(--text-secondary)' }}>{room.description}</p>

          <div style={{ margin: '18px 0', padding: 14, background: 'var(--bg-subtle)', borderRadius: 8 }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Monthly Rent Per Bed</div>
            <div style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
              ₹{Number(room.rentPerBed).toLocaleString('en-IN')} <span style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)' }}>/ month</span>
            </div>
          </div>

          <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>Amenities Included</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {(room.amenities || []).map((am) => (
              <span key={am} className="badge badge-neutral">
                <CheckCircle2 size={12} color="var(--brand-primary)" /> {am}
              </span>
            ))}
          </div>

          <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>
            Bed-Level Availability ({room.availableBeds} of {room.totalBeds} Available)
          </h3>
          <div
            className="grid"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 10 }}
          >
            {(room.beds || []).map((bed) => (
              <div key={bed._id} className={`bed-chip ${bed.status.toLowerCase()}`}>
                <span>{bed.bedLabel}</span>
                <StatusBadge status={bed.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: 6 }}>Request a Bed in Room {room.roomNumber}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 0 }}>
            Submitting a request sends your preference to the Nixon PG Admin for review and bed allocation.
          </p>

          {!user ? (
            <div style={{ padding: 18, background: 'var(--bg-subtle)', borderRadius: 8 }}>
              <p style={{ marginTop: 0 }}>Please log in or register as a customer to submit a booking request.</p>
              <div className="flex-center">
                <Link to="/login" className="btn btn-primary">Login</Link>
                <Link to="/register" className="btn btn-secondary">Register</Link>
              </div>
            </div>
          ) : user.role === 'ADMIN' ? (
            <div style={{ padding: 18, background: 'var(--bg-subtle)', borderRadius: 8 }}>
              <p style={{ margin: 0 }}>
                You are logged in as <strong>ADMIN</strong>. Manage allocations directly from the Admin Portal.
              </p>
            </div>
          ) : !canRequest ? (
            <div style={{ padding: 18, background: 'var(--danger-bg)', color: 'var(--danger)', borderRadius: 8 }}>
              This room currently has status <strong>{room.availabilityStatus}</strong> with 0 available beds.
              Please browse other available rooms at Nixon PG.
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit}>
              <FormField label="Preferred Available Bed (Optional)">
                <select
                  className="form-select"
                  value={preferredBedId}
                  onChange={(e) => setPreferredBedId(e.target.value)}
                >
                  <option value="">Any available bed in Room {room.roomNumber}</option>
                  {availableBedsList.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.bedLabel} (Bed #{b.bedNumber})
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Preferred Move-In Date" required>
                <input
                  type="date"
                  className="form-input"
                  min={new Date().toISOString().split('T')[0]}
                  value={requestedMoveInDate}
                  onChange={(e) => setRequestedMoveInDate(e.target.value)}
                  required
                />
              </FormField>

              <FormField label="Message / Notes for Admin">
                <textarea
                  className="form-textarea"
                  rows={3}
                  maxLength={500}
                  placeholder="Share college/workplace or preferred timing..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </FormField>

              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                <Calendar size={16} /> {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomDetailPage;
