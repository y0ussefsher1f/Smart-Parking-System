/**
 * TrafficLight — visual red/green indicator based on parking availability.
 */
export default function TrafficLight({ available }) {
  const isFull = available === 0;
  const statusClass = isFull ? 'red' : 'green';
  const label = isFull ? 'Parking Full' : 'Spaces Available';

  return (
    <div className="traffic-section fade-in fade-in-delay-2">
      <div className={`traffic-light ${statusClass}`}>
        <div className="traffic-circle red-light" />
        <div className="traffic-circle green-light" />
        <div className="traffic-label">{label}</div>
      </div>
    </div>
  );
}
