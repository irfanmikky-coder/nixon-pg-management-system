import { Link } from 'react-router-dom';
import { BedDouble, Snowflake, Fan, ArrowRight, Layers } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { getAssetUrl } from '../../services/api';

const RoomCard = ({ room, detailBasePath = '/rooms' }) => {
  const hasImage = room.images && room.images.length > 0;
  const isAC = room.airConditioning === 'AC';

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        <div className="room-card-img">
          {hasImage ? (
            <img
              src={getAssetUrl(room.images[0])}
              alt={`Nixon PG Room ${room.roomNumber}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ textAlign: 'center', padding: 16 }}>
              <BedDouble size={34} style={{ margin: '0 auto 6px', opacity: 0.9 }} />
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>Room {room.roomNumber}</div>
              <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>
                {room.floorId?.floorName || 'Nixon PG'}
              </div>
            </div>
          )}
        </div>

        <div className="flex-between" style={{ marginBottom: 8 }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Room {room.roomNumber}</h3>
          <StatusBadge status={room.availabilityStatus} />
        </div>

        <div className="flex-center" style={{ gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
          <span className="badge badge-neutral">
            <Layers size={12} /> Floor {room.floorId?.floorNumber || '-'}
          </span>
          <span className={`badge ${isAC ? 'badge-info' : 'badge-neutral'}`}>
            {isAC ? <Snowflake size={12} /> : <Fan size={12} />}
            {isAC ? 'AC' : 'Non-AC'}
          </span>
          <span className="badge badge-neutral">{room.sharingType}-Sharing</span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
            padding: '10px 0',
            borderTop: '1px solid var(--border-color)',
            borderBottom: '1px solid var(--border-color)',
            marginBottom: 12,
            textAlign: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Total Beds</div>
            <div style={{ fontWeight: 700 }}>{room.totalBeds}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Occupied</div>
            <div style={{ fontWeight: 700, color: 'var(--danger)' }}>{room.occupiedBeds}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Available</div>
            <div style={{ fontWeight: 700, color: 'var(--success)' }}>{room.availableBeds}</div>
          </div>
        </div>
      </div>

      <div className="flex-between">
        <div>
          <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
            ₹{Number(room.rentPerBed).toLocaleString('en-IN')}
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}> / bed / mo</span>
        </div>
        <Link to={`${detailBasePath}/${room._id}`} className="btn btn-primary btn-sm">
          View Details <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
};

export default RoomCard;
