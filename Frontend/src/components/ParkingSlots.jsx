/**
 * ParkingSlots — renders a card for each individual parking slot.
 */
export default function ParkingSlots({ slots }) {
  return (
    <div className="slots-section fade-in fade-in-delay-3">
      <h2 className="slots-heading">
        <span>🚗</span> Parking Slots
      </h2>

      <div className="slots-grid">
        {slots.map((slot) => {
          const statusClass = slot.occupied ? 'occupied' : 'free';
          const icon = slot.occupied ? '🚗' : '✅';
          const label = slot.occupied ? 'Occupied' : 'Free';

          return (
            <div key={slot.id} className={`slot-card ${statusClass}`}>
              <div className="slot-icon">{icon}</div>
              <div className="slot-number">Slot {slot.id}</div>
              <div className="slot-status">{label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
