const LoadingSkeleton = ({ rows = 4, height = 44 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} className="skeleton" style={{ height }} />
    ))}
  </div>
);

export default LoadingSkeleton;
