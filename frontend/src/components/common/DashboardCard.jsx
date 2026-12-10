const DashboardCard = ({ label, value, subtext, icon: Icon, accentColor }) => (
  <div className="card stat-card">
    <div>
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={accentColor ? { color: accentColor } : undefined}>
        {value}
      </div>
      {subtext && <div className="stat-sub">{subtext}</div>}
    </div>
    {Icon && (
      <div className="stat-icon">
        <Icon size={20} />
      </div>
    )}
  </div>
);

export default DashboardCard;
