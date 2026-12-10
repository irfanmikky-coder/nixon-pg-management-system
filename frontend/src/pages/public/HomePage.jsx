import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Building2, CheckCircle2, ShieldCheck, Wifi, ArrowRight, Snowflake } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import RoomCard from '../../components/common/RoomCard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

const HomePage = () => {
  const [overview, setOverview] = useState(null);
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [ovRes, roomsRes] = await Promise.all([
          api.get('/dashboard/public'),
          api.get('/rooms/availability', { params: { limit: 6, page: 1 } }),
        ]);
        setOverview(ovRes.data.data);
        setFeaturedRooms(roomsRes.data.data || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div>
      <section className="hero-banner">
        <div className="container">
          <div className="badge" style={{ background: 'rgba(204, 251, 241, 0.16)', color: '#99f6e4', marginBottom: 14 }}>
            Single Building • 5 Floors • 25 Rooms • 80 Beds
          </div>
          <h1>Comfortable, Transparent Paying Guest Living at NIXON PG</h1>
          <p>
            Browse live bed-level room availability across all five floors of Nixon PG, compare AC and
            Non-AC sharing options, check transparent monthly rents, and submit your booking request online.
          </p>
          <div className="flex-center" style={{ marginTop: 26, flexWrap: 'wrap', gap: 12 }}>
            <Link to="/rooms" className="btn btn-primary" style={{ padding: '12px 22px' }}>
              Explore Available Rooms <ArrowRight size={16} />
            </Link>
            <Link
              to="/register"
              className="btn btn-secondary"
              style={{ padding: '12px 22px', background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.25)' }}
            >
              Create Customer Account
            </Link>
          </div>

          {overview && (
            <div className="grid grid-4" style={{ marginTop: 40 }}>
              <div className="card" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.14)', color: '#fff' }}>
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1', textTransform: 'uppercase' }}>Available Beds</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#5eead4' }}>{overview.availableBeds}</div>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Out of {overview.totalBeds} total beds</div>
              </div>
              <div className="card" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.14)', color: '#fff' }}>
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1', textTransform: 'uppercase' }}>Available Rooms</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{overview.availableRooms}</div>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>{overview.fullRooms} rooms currently full</div>
              </div>
              <div className="card" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.14)', color: '#fff' }}>
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1', textTransform: 'uppercase' }}>AC Availability</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{overview.availableAcBeds}</div>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Beds across {overview.availableAcRooms} AC rooms</div>
              </div>
              <div className="card" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.14)', color: '#fff' }}>
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1', textTransform: 'uppercase' }}>Non-AC Availability</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{overview.availableNonAcBeds}</div>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Beds across {overview.availableNonAcRooms} Non-AC rooms</div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="flex-between" style={{ marginBottom: 24 }}>
            <div>
              <h2 style={{ marginBottom: 4 }}>Live Room Availability at Nixon PG</h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Real-time room and bed counts calculated directly from confirmed allocations.
              </p>
            </div>
            <Link to="/rooms" className="btn btn-secondary">
              View All 25 Rooms <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeleton rows={3} height={140} />
          ) : error ? (
            <div className="card" style={{ color: 'var(--danger)' }}>{error}</div>
          ) : (
            <div className="grid grid-3">
              {featuredRooms.map((room) => (
                <RoomCard key={room._id} room={room} detailBasePath="/rooms" />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section" style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border-color)' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: 32 }}>Why Choose Nixon PG</h2>
          <div className="grid grid-4">
            <div className="card">
              <Building2 size={24} color="var(--brand-primary)" />
              <h3 style={{ marginTop: 12, fontSize: '1rem' }}>5 Dedicated Floors</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Structured 5-floor accommodation with 5 well-planned rooms per floor (2, 3, 4, and 5 sharing).
              </p>
            </div>
            <div className="card">
              <Snowflake size={24} color="var(--brand-primary)" />
              <h3 style={{ marginTop: 12, fontSize: '1rem' }}>AC & Non-AC Options</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Flexible comfort and pricing tiers clearly displayed per bed before you submit a request.
              </p>
            </div>
            <div className="card">
              <Wifi size={24} color="var(--brand-primary)" />
              <h3 style={{ marginTop: 12, fontSize: '1rem' }}>Study-Ready Amenities</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                High-speed Wi-Fi, power backup, RO drinking water, housekeeping, and CCTV security.
              </p>
            </div>
            <div className="card">
              <ShieldCheck size={24} color="var(--brand-primary)" />
              <h3 style={{ marginTop: 12, fontSize: '1rem' }}>Verified Allocation</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Bed-level booking tracking and transparent rent records directly inside your resident portal.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
