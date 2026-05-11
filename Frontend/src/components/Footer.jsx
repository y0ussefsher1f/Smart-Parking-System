/**
 * Footer — bottom bar with project credits.
 */
export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer-text">
        <span>Smart Parking System</span> &mdash; IoT Project &bull; Advanced Networks &bull; {new Date().getFullYear()}
      </p>
    </footer>
  );
}
