/**
 * Header — top bar with branding and ESP32 connection status indicator.
 */
export default function Header({ esp32Online }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="header-icon">🅿️</div>
          <div>
            <div className="header-title">Smart Parking System</div>
            <div className="header-subtitle">IoT Real-Time Dashboard</div>
          </div>
        </div>

        {/* ESP32 connection status */}
        <div className="esp32-status">
          <span className={`esp32-dot ${esp32Online ? 'esp32-dot--online' : 'esp32-dot--offline'}`} />
          <span className="esp32-label">
            ESP32 {esp32Online ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>
    </header>
  );
}
