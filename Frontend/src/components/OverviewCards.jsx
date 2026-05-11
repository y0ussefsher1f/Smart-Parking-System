/**
 * OverviewCards — three summary cards: available, occupied, total.
 */
export default function OverviewCards({ available, total }) {
  const occupied = total - available;

  return (
    <div className="overview-grid">
      <div className="stat-card available fade-in fade-in-delay-1">
        <div className="stat-card-label">
          <span>🟢</span> Available Slots
        </div>
        <div className="stat-card-value">{available}</div>
        <div className="stat-card-sub">Ready for parking</div>
      </div>

      <div className="stat-card occupied fade-in fade-in-delay-2">
        <div className="stat-card-label">
          <span>🔴</span> Occupied Slots
        </div>
        <div className="stat-card-value">{occupied}</div>
        <div className="stat-card-sub">Currently in use</div>
      </div>

      <div className="stat-card total fade-in fade-in-delay-3">
        <div className="stat-card-label">
          <span>📊</span> Total Capacity
        </div>
        <div className="stat-card-value">{total}</div>
        <div className="stat-card-sub">Parking slots</div>
      </div>
    </div>
  );
}
