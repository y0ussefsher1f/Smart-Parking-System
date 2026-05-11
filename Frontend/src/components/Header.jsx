/**
 * Header — top bar with branding.
 */
export default function Header() {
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
      </div>
    </header>
  );
}
