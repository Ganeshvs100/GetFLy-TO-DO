export default function StatsCard({ label, value, icon: Icon, variant, active, onClick }) {
  return (
    <div
      className={`stat-card ${active ? 'active' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
      <div className={`stat-icon ${variant}`}>
        <Icon size={20} />
      </div>
    </div>
  );
}
