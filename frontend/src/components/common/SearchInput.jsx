import { Search } from 'lucide-react';

const SearchInput = ({ value, onChange, placeholder = 'Search...', style }) => (
  <div className="search-input-wrap" style={style}>
    <Search
      size={16}
      style={{
        position: 'absolute',
        left: 11,
        top: '50%',
        transform: 'translateY(-50%)',
        color: 'var(--text-muted)',
      }}
    />
    <input
      type="search"
      className="form-input"
      style={{ paddingLeft: 34 }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
    />
  </div>
);

export default SearchInput;
