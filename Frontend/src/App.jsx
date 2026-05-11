import Header from './components/Header';
import OverviewCards from './components/OverviewCards';
import TrafficLight from './components/TrafficLight';
import ParkingSlots from './components/ParkingSlots';
import GateControl from './components/GateControl';
import Footer from './components/Footer';
import { useParkingData } from './hooks/useParkingData';

export default function App() {
  const { data, loading, error, esp32Online } = useParkingData();

  return (
    <div className="app-wrapper">
      <Header esp32Online={esp32Online} />

      <main className="main-content">
        {loading && (
          <div className="loading-overlay">
            <div className="spinner" />
            <span className="loading-text">Connecting to parking system…</span>
          </div>
        )}

        {!loading && error && (
          <div className="error-banner">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {!loading && data && (
          <>
            <OverviewCards available={data.available} total={data.total} />
            <TrafficLight available={data.available} />
            <ParkingSlots slots={data.slots} />
            <GateControl />

            {data.lastUpdated && (
              <div className="updated-bar fade-in fade-in-delay-4">
                Last updated: {new Date(data.lastUpdated).toLocaleTimeString()}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
