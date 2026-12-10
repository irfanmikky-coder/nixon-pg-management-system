import { RotateCcw } from 'lucide-react';

const FilterControls = ({ filters, onChange, onReset }) => (
  <div className="card" style={{ marginBottom: 20 }}>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
        gap: 12,
        alignItems: 'end',
      }}
    >
      <div>
        <label className="form-label">AC Type</label>
        <select
          className="form-select"
          value={filters.airConditioning}
          onChange={(e) => onChange('airConditioning', e.target.value)}
        >
          <option value="">All (AC & Non-AC)</option>
          <option value="AC">AC Rooms</option>
          <option value="NON_AC">Non-AC Rooms</option>
        </select>
      </div>

      <div>
        <label className="form-label">Sharing</label>
        <select
          className="form-select"
          value={filters.sharingType}
          onChange={(e) => onChange('sharingType', e.target.value)}
        >
          <option value="">All Sharing</option>
          <option value="2">2 Sharing</option>
          <option value="3">3 Sharing</option>
          <option value="4">4 Sharing</option>
          <option value="5">5 Sharing</option>
        </select>
      </div>

      <div>
        <label className="form-label">Floor</label>
        <select
          className="form-select"
          value={filters.floorNumber}
          onChange={(e) => onChange('floorNumber', e.target.value)}
        >
          <option value="">All Floors</option>
          <option value="1">Floor 1</option>
          <option value="2">Floor 2</option>
          <option value="3">Floor 3</option>
          <option value="4">Floor 4</option>
          <option value="5">Floor 5</option>
        </select>
      </div>

      <div>
        <label className="form-label">Min Rent (₹)</label>
        <input
          type="number"
          className="form-input"
          placeholder="e.g. 5000"
          value={filters.minRent}
          onChange={(e) => onChange('minRent', e.target.value)}
        />
      </div>

      <div>
        <label className="form-label">Max Rent (₹)</label>
        <input
          type="number"
          className="form-input"
          placeholder="e.g. 10000"
          value={filters.maxRent}
          onChange={(e) => onChange('maxRent', e.target.value)}
        />
      </div>

      <div>
        <label className="form-label">Sort By</label>
        <select
          className="form-select"
          value={`${filters.sortBy}:${filters.sortOrder}`}
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split(':');
            onChange('sortBy', sortBy);
            onChange('sortOrder', sortOrder);
          }}
        >
          <option value="roomNumber:asc">Room Number (Low-High)</option>
          <option value="rentPerBed:asc">Rent (Low-High)</option>
          <option value="rentPerBed:desc">Rent (High-Low)</option>
          <option value="floor:asc">Floor (1-5)</option>
        </select>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 6 }}>
        <label className="flex-center" style={{ cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600 }}>
          <input
            type="checkbox"
            checked={filters.availableOnly}
            onChange={(e) => onChange('availableOnly', e.target.checked)}
          />
          Available Only
        </label>
      </div>

      <div>
        <button type="button" className="btn btn-secondary" onClick={onReset} style={{ width: '100%' }}>
          <RotateCcw size={15} /> Reset Filters
        </button>
      </div>
    </div>
  </div>
);

export default FilterControls;
