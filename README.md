# 🚗 Smart Parking System

A real-time IoT-based Smart Parking System built using ESP32, MQTT, Node.js, and React.  
The system detects parking slot occupancy, automates gate access, and provides a live web dashboard for remote monitoring.

---

## 📌 Features

- Real-time parking slot detection
- Automatic gate barrier using servo motor
- LCD display for available parking slots
- MQTT-based IoT communication
- Live web dashboard
- Cloud-hosted backend and MQTT broker
- WAN-scale remote monitoring
- Professional physical maquette/prototype

---

## 🧠 System Architecture

```text
Sensors → ESP32 → MQTT Broker → Backend API → Web Dashboard
```

---

## ⚙️ Hardware Components

- ESP32 Development Board
- 3 Ultrasonic Sensors
- 2 IR Sensors
- Servo Motor
- 16x2 I2C LCD Display
- Breadboard & Jumper Wires
- Foam Board Maquette

---

## 🌐 Technologies Used

### Embedded Systems
- ESP32
- Arduino IDE
- C++

### Backend
- Node.js
- Express.js
- MQTT.js

### Frontend
- React
- Vite

### IoT Communication
- MQTT Protocol
- Eclipse Mosquitto

### Cloud Hosting
- Railway
- Vercel

---

## 📡 MQTT Topics

### Publish Topic
```text
parking/status
```

Example:
```json
{
  "slot1": 1,
  "slot2": 0,
  "slot3": 1,
  "available": 1,
  "gate": "OPEN"
}
```

### Subscribe Topic
```text
parking/control
```

Commands:
```text
OPEN
CLOSE
```

---

## 🚦 System Workflow

1. Ultrasonic sensors detect occupied parking slots
2. ESP32 calculates available spaces
3. IR sensor detects arriving vehicle
4. Servo motor opens the gate
5. LCD updates parking availability
6. ESP32 publishes MQTT data
7. Backend processes the data
8. Frontend dashboard updates in real time

---

## 📁 Project Structure

```text
Smart-Parking-System/
│
├── frontend/       # React frontend dashboard
├── backend/        # Node.js backend server
├── esp32/          # ESP32 Arduino code
├── assets/         # Images/screenshots
├── docs/           # Report and poster
└── README.md
```

---

## 🚀 Deployment

|   Service   | Platform |
|-------------|----------|
| Frontend    | Vercel   |
| Backend     | Railway  |
| MQTT Broker | Railway  |

---

## 👨‍💻 Team Members

|      Name      |    ID     |
|----------------|-----------|
| Youssef Sherif | 231027117 |
| Amr Emad       | 231007784 |
| Adham Mohamed  | 231007979 |
