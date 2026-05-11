const API_BASE = import.meta.env.VITE_API_URL || 'https://smart-parking-system-backend-production.up.railway.app';

/**
 * Fetch current parking status from the backend.
 * Returns the full parking state object.
 */
export async function fetchParkingStatus() {
  const response = await fetch(`${API_BASE}/status`);

  if (!response.ok) {
    throw new Error(`Server responded with ${response.status}`);
  }

  return response.json();
}

/**
 * Fetch server health / MQTT connection info.
 */
export async function fetchHealth() {
  const response = await fetch(`${API_BASE}/health`);

  if (!response.ok) {
    throw new Error(`Health check failed: ${response.status}`);
  }

  return response.json();
}

/**
 * Send a manual gate control command to the backend.
 * @param {string} action - 'OPEN' or 'CLOSE'
 */
export async function controlGate(action) {
  const response = await fetch(`${API_BASE}/gate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ action }),
  });

  if (!response.ok) {
    throw new Error(`Gate control failed: ${response.status}`);
  }

  return response.json();
}
