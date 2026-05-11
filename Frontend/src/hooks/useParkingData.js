import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchParkingStatus, fetchHealth } from '../api';

const POLL_INTERVAL = 1000; // 1 second

/**
 * Custom hook that polls the backend every second
 * and returns the latest parking state plus connection info.
 */
export function useParkingData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [esp32Online, setEsp32Online] = useState(false);
  const intervalRef = useRef(null);

  const poll = useCallback(async () => {
    try {
      const [status, health] = await Promise.all([
        fetchParkingStatus(),
        fetchHealth(),
      ]);

      setData(status);
      setEsp32Online(status.esp32Online ?? false);
      setError(null);

      if (loading) setLoading(false);
    } catch (err) {
      setError('Unable to reach the server. Check if the backend is running.');

      if (loading) setLoading(false);
    }
  }, [loading]);

  useEffect(() => {
    // Initial fetch
    poll();

    // Set up polling interval
    intervalRef.current = setInterval(poll, POLL_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [poll]);

  return { data, loading, error, esp32Online };
}
