const mqtt = require('mqtt');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;
const TOTAL_SLOTS = 3;

// ===== Middleware =====
app.use(cors());
app.use(express.json());

// ===== Parking State =====
let parkingState = {
  available: TOTAL_SLOTS,
  total: TOTAL_SLOTS,
  slots: [
    { id: 1, occupied: false },
    { id: 2, occupied: false },
    { id: 3, occupied: false },
  ],
  lastUpdated: null,
};

let mqttConnected = false;
let esp32Online = false;

// ===== MQTT Connection =====
const MQTT_BROKER = 'mqtt://nozomi.proxy.rlwy.net:59100';
const MQTT_TOPIC = 'parking/status';

const client = mqtt.connect(MQTT_BROKER, {
  reconnectPeriod: 5000,
  connectTimeout: 10000,
});

client.on('connect', () => {
  mqttConnected = true;
  console.log(`[MQTT] Connected to broker`);
  client.subscribe(MQTT_TOPIC, (err) => {
    if (err) {
      console.error(`[MQTT] Subscribe error:`, err.message);
    } else {
      console.log(`[MQTT] Subscribed to "${MQTT_TOPIC}"`);
    }
  });
  client.subscribe('parking/presence', (err) => {
    if (err) {
      console.error(`[MQTT] Subscribe error (presence):`, err.message);
    } else {
      console.log(`[MQTT] Subscribed to "parking/presence"`);
    }
  });
});

client.on('message', (topic, message) => {
  // ---- ESP32 presence ----
  if (topic === 'parking/presence') {
    esp32Online = message.toString() === 'ONLINE';
    console.log(`[MQTT] ESP32 presence: ${message.toString()}`);
    return;
  }

  // ---- Parking status ----
  try {
    const data = JSON.parse(message.toString());

    // Read each sensor's value directly (1 = occupied, 0 = free)
    const slots = [
      { id: 1, occupied: data.slot1 === 1 },
      { id: 2, occupied: data.slot2 === 1 },
      { id: 3, occupied: data.slot3 === 1 },
    ];

    const available = slots.filter((s) => !s.occupied).length;

    parkingState = {
      available,
      total: TOTAL_SLOTS,
      slots,
      lastUpdated: new Date().toISOString(),
    };

    console.log(`[MQTT] Updated — ${available}/${TOTAL_SLOTS} available`);
  } catch (err) {
    console.error('[MQTT] Failed to parse message:', err.message);
  }
});

client.on('error', (err) => {
  console.error('[MQTT] Connection error:', err.message);
});

client.on('offline', () => {
  mqttConnected = false;
  console.warn('[MQTT] Client went offline');
});

client.on('reconnect', () => {
  console.log('[MQTT] Attempting to reconnect…');
});

// ===== API Routes =====

// Primary endpoint: full parking status
app.get('/status', (req, res) => {
  res.json({ ...parkingState, esp32Online });
});

// Health check / connection info
app.get('/health', (req, res) => {
  res.json({
    server: 'ok',
    mqtt: mqttConnected ? 'connected' : 'disconnected',
    uptime: process.uptime(),
  });
});

// Secondary endpoint: manual gate control
app.post('/gate', (req, res) => {
  const { action } = req.body;
  
  if (!action || !['OPEN', 'CLOSE'].includes(action.toUpperCase())) {
    return res.status(400).json({ error: 'Invalid action. Must be OPEN or CLOSE.' });
  }

  if (!mqttConnected) {
    return res.status(503).json({ error: 'MQTT broker is disconnected' });
  }

  // Publish the action to the control topic
  client.publish('parking/control', action.toUpperCase(), (err) => {
    if (err) {
      console.error('[MQTT] Publish error:', err.message);
      return res.status(500).json({ error: 'Failed to send command' });
    }
    console.log(`[MQTT] Published manual gate control: ${action.toUpperCase()}`);
    res.json({ success: true, action: action.toUpperCase() });
  });
});

// Catch-all for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error('[Server] Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// ===== Start Server =====
const server = app.listen(PORT, () => {
  console.log(`[Server] Running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[Server] Shutting down…');
  client.end();
  server.close(() => process.exit(0));
});