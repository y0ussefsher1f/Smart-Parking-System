#include <WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <ESP32Servo.h>

// ================= WIFI =================
const char* ssid     = "Youssef’s iPhone";
const char* password = "123456789";

// ================= MQTT =================
const char* mqtt_server = "nozomi.proxy.rlwy.net";
const int   mqtt_port   = 59100;

WiFiClient   espClient;
PubSubClient client(espClient);

// ================= LCD =================
LiquidCrystal_I2C lcd(0x27, 16, 2);

// ================= SERVO =================
Servo gate;

// ================= ULTRASONIC PINS =================
#define TRIG1 5
#define ECHO1 18
#define TRIG2 4
#define ECHO2 19
#define TRIG3 12
#define ECHO3 14

// ================= IR PINS =================
#define IR_BEFORE 23   // outside sensor (before gate)
#define IR_AFTER  25   // inside sensor  (after gate)

// ================= STATE =================
enum State { IDLE, ENTERING, EXITING, BLOCKED, MANUAL_OPEN };
State gateState = IDLE;

unsigned long gateOpenedAt = 0;
const unsigned long GATE_TIMEOUT_MS = 8000;  // safety — extends if car still on sensor

int prevBefore = HIGH;
int prevAfter  = HIGH;

// ================= MQTT CHANGE DETECTION =================
int lastS1 = -1, lastS2 = -1, lastS3 = -1;
State lastGateState = IDLE;

// ================= ULTRASONIC =================
float getDistance(int trig, int echo) {
  digitalWrite(trig, LOW);
  delayMicroseconds(2);
  digitalWrite(trig, HIGH);
  delayMicroseconds(10);
  digitalWrite(trig, LOW);
  long duration = pulseIn(echo, HIGH, 30000);  // 30ms timeout (~5m max range)
  if (duration == 0) return 999.0;             // no echo → treat as empty
  return duration * 0.034 / 2.0;
}

// ================= WIFI =================
void setup_wifi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.printf("\nWiFi connected! IP: %s\n", WiFi.localIP().toString().c_str());
}

// ================= MQTT CALLBACK =================
void mqttCallback(char* topic, byte* payload, unsigned int length) {
  String msg;
  for (unsigned int i = 0; i < length; i++) msg += (char)payload[i];
  Serial.printf("MQTT [%s]: %s\n", topic, msg.c_str());

  if (String(topic) == "parking/control") {
    if (msg == "OPEN") {
      gate.write(90);
      gateState = MANUAL_OPEN;
    }
    if (msg == "CLOSE") {
      gate.write(0);
      gateState = IDLE;
    }
  }
}

// ================= MQTT RECONNECT =================
void reconnect() {
  while (!client.connected()) {
    Serial.print("Connecting to MQTT...");
    // Last Will: broker publishes OFFLINE to parking/presence if we drop
    if (client.connect("ESP32ParkingClient",
                       nullptr, nullptr,
                       "parking/presence", 0, true, "OFFLINE")) {
      Serial.println("connected!");
      // Announce we are online (retained so backend sees it on reconnect)
      client.publish("parking/presence", "ONLINE", true);
      client.subscribe("parking/control");
    } else {
      Serial.printf("failed (rc=%d), retrying in 2s\n", client.state());
      delay(2000);
    }
  }
}

// ================= SETUP =================
void setup() {
  Serial.begin(115200);

  // Ultrasonic
  pinMode(TRIG1, OUTPUT); pinMode(ECHO1, INPUT);
  pinMode(TRIG2, OUTPUT); pinMode(ECHO2, INPUT);
  pinMode(TRIG3, OUTPUT); pinMode(ECHO3, INPUT);

  // IR
  pinMode(IR_BEFORE, INPUT);
  pinMode(IR_AFTER,  INPUT);

  // LCD
  Wire.begin(21, 22);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Smart Parking   ");
  lcd.setCursor(0, 1);
  lcd.print("Starting...     ");

  // Servo — gate closed at boot
  gate.attach(13);
  gate.write(0);

  // WiFi + MQTT
  setup_wifi();
  client.setKeepAlive(5);          // broker detects dropout within ~8s
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(mqttCallback);

  lcd.clear();
}

// ================= LOOP =================
void loop() {
  if (!client.connected()) reconnect();
  client.loop();

  // ===== SLOT DETECTION =====
  float d1 = getDistance(TRIG1, ECHO1);
  float d2 = getDistance(TRIG2, ECHO2);
  float d3 = getDistance(TRIG3, ECHO3);

  int s1 = (d1 < 10) ? 1 : 0;
  int s2 = (d2 < 10) ? 1 : 0;
  int s3 = (d3 < 10) ? 1 : 0;

  int occupied  = s1 + s2 + s3;
  int available = 3 - occupied;

  // ===== IR READINGS =====
  int before = digitalRead(IR_BEFORE);
  int after  = digitalRead(IR_AFTER);

  // ===== GATE STATE MACHINE =====
  switch (gateState) {

    case IDLE:
      // Rising edge only — react once when car first arrives
      if (before == LOW && prevBefore == HIGH) {
        if (available > 0) {
          gate.write(90);
          gateOpenedAt = millis();
          gateState = ENTERING;
          Serial.println("Gate: ENTERING");
        } else {
          gateState = BLOCKED;
          Serial.println("Gate: BLOCKED — parking full");
        }
      }
      else if (after == LOW && prevAfter == HIGH) {
        gate.write(90);             // always allow exit
        gateOpenedAt = millis();
        gateState = EXITING;
        Serial.println("Gate: EXITING");
      }
      break;

    case ENTERING:
      // Only close when BOTH sensors are clear — car has fully passed through
      if (before == HIGH && after == HIGH) {
        gate.write(0);
        gateState = IDLE;
        Serial.println("Gate: closed after ENTERING");
      }
      // Timeout: only close if sensors are truly clear; otherwise extend
      else if (millis() - gateOpenedAt > GATE_TIMEOUT_MS) {
        if (before == HIGH && after == HIGH) {
          gate.write(0);
          gateState = IDLE;
          Serial.println("Gate: closed (timeout, sensors clear)");
        } else {
          gateOpenedAt = millis();  // car still crossing — never close on it
          Serial.println("Gate: timeout extended — car still on sensor");
        }
      }
      break;

    case EXITING:
      // Only close when BOTH sensors are clear — car has fully left
      if (before == HIGH && after == HIGH) {
        gate.write(0);
        gateState = IDLE;
        Serial.println("Gate: closed after EXITING");
      }
      else if (millis() - gateOpenedAt > GATE_TIMEOUT_MS) {
        if (before == HIGH && after == HIGH) {
          gate.write(0);
          gateState = IDLE;
          Serial.println("Gate: closed (timeout, sensors clear)");
        } else {
          gateOpenedAt = millis();
          Serial.println("Gate: timeout extended — car still on sensor");
        }
      }
      break;

    case BLOCKED:
      // Parking full — wait for the person to walk away, then return to IDLE
      if (before == HIGH) {
        gateState = IDLE;
        Serial.println("Gate: IDLE (blocked person left)");
      }
      break;

    case MANUAL_OPEN:
      // Stay open until manual CLOSE is received.
      break;
  }

  // Save IR state for next loop edge detection
  prevBefore = before;
  prevAfter  = after;

  // ===== LCD =====
  lcd.setCursor(0, 0);
  lcd.print("Slots Left:     ");
  lcd.setCursor(12, 0);
  lcd.print(available);

  lcd.setCursor(0, 1);
  switch (gateState) {
    case BLOCKED:     lcd.print("NO ENTRY - FULL "); break;
    case ENTERING:    lcd.print("GATE OPEN - IN  "); break;
    case EXITING:     lcd.print("GATE OPEN - OUT "); break;
    case MANUAL_OPEN: lcd.print("GATE OPEN - MAN "); break;
    case IDLE:
      if (available == 0) lcd.print("PARKING FULL    ");
      else                lcd.print("WELCOME         ");
      break;
  }

  // ===== MQTT PUBLISH (only on state change) =====
  if (s1 != lastS1 || s2 != lastS2 || s3 != lastS3 || gateState != lastGateState) {
    const char* gateStr;
    switch (gateState) {
      case ENTERING:    gateStr = "ENTERING"; break;
      case EXITING:     gateStr = "EXITING";  break;
      case BLOCKED:     gateStr = "BLOCKED";  break;
      case MANUAL_OPEN: gateStr = "MANUAL_OPEN"; break;
      default:          gateStr = "CLOSED";   break;
    }

    char msg[128];
    sprintf(msg,
      "{\"slot1\":%d,\"slot2\":%d,\"slot3\":%d,\"available\":%d,\"gate\":\"%s\"}",
      s1, s2, s3, available, gateStr
    );
    client.publish("parking/status", msg, true);  // retained = true
    Serial.printf("Published: %s\n", msg);

    lastS1 = s1; lastS2 = s2; lastS3 = s3;
    lastGateState = gateState;
  }

  delay(100);  // 100ms loop — fast enough for IR edge detection
}