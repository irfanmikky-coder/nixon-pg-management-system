import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import FilterControls from '../../components/common/FilterControls';
import SearchInput from '../../components/common/SearchInput';
import RoomCard from '../../components/common/RoomCard';
import Pagination from '../../components/common/Pagination';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';

const INITIAL_FILTERS = {
  airConditioning: '',
  sharingType: '',
  floorNumber: '',
  minRent: '',
  maxRent: '',
  availableOnly: false,
  search: '',
  sortBy: 'roomNumber',
  sortOrder: 'asc',
};

const RoomsPreviewPage = ({ detailBasePath = '/rooms', title = 'Nixon PG Rooms & Live Availability' }) => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [rooms, setRooms] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9, sortBy: filters.sortBy, sortOrder: filters.sortOrder };
      if (filters.airConditioning) params.airConditioning = filters.airConditioning;
      if (filters.sharingType) params.sharingType = filters.sharingType;
      if (filters.floorNumber) params.floorNumber = filters.floorNumber;
      if (filters.minRent) params.minRent = filters.minRent;
      if (filters.maxRent) params.maxRent = filters.maxRent;
      if (filters.availableOnly) params.availableOnly = true;
      if (filters.search) params.search = filters.search;

      const res = await api.get('/rooms/availability', { params });
      setRooms(res.data.data || []);
      setPagination(res.data.pagination || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const handleFilterChange = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setPage(1);
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="container section">
      <div className="flex-between" style={{ marginBottom: 20 }}>
        <div>
          <h1 style={{ marginBottom: 4 }}>{title}</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Filter by AC/Non-AC, sharing capacity, floor, and monthly rent per bed.
          </p>
        </div>
        <SearchInput
          value={filters.search}
          onChange={(val) => handleFilterChange('search', val)}
          placeholder="Search room number (e.g. 103)"
        />
      </div>

      <FilterControls filters={filters} onChange={handleFilterChange} onReset={handleReset} />

      {loading ? (
        <LoadingSkeleton rows={4} height={110} />
      ) : error ? (
        <div className="card" style={{ color: 'var(--danger)' }}>{error}</div>
      ) : rooms.length === 0 ? (
        <EmptyState
          title="No rooms match your filters"
          description="Try clearing some filter criteria or unchecking Available Only to view all 25 rooms."
          action={
            <button type="button" className="btn btn-primary" onClick={handleReset}>
              Reset All Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-3">
            {rooms.map((room) => (
              <RoomCard key={room._id} room={room} detailBasePath={detailBasePath} />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default RoomsPreviewPage;
