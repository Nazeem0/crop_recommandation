#include <Adafruit_SSD1306.h>
#include <Adafruit_GFX.h>
#include <DHT.h>
#include <ESP32Servo.h>

// ---------------- PINOUT ----------------
#define DHTPIN 4
#define DHTTYPE DHT11
#define SOIL_PIN 34
#define SERVO_PIN 18

// ---------- OLED CONFIG ----------
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, -1);

DHT dht(DHTPIN, DHTTYPE);
Servo servo;

void setup() {
  Serial.begin(115200);

  dht.begin();

  // Soil Moisture Pin
  pinMode(SOIL_PIN, INPUT);

  // Servo
  servo.attach(SERVO_PIN);
  servo.write(0);  // Gate closed

  // OLED Init
  Wire.begin(21, 22);  // SDA, SCL
  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("OLED not found!");
    for (;;);
  }
  display.clearDisplay();
  display.display();
}

void loop() {
  // -------- READ SENSOR VALUES --------
  float humidity = dht.readHumidity();
  float temp = dht.readTemperature();

  int soilValue = analogRead(SOIL_PIN);
  int soilPercent = map(soilValue, 0, 4095, 100, 0);  // 0-dry, 100-wet

  Serial.print("Soil Moisture: ");
  Serial.println(soilPercent);

  // -------- SERVO CONTROL --------
  String soilStatus;

  if (soilPercent < 30) {  // Less moisture → open gate
    servo.write(90);
    soilStatus = "Soil Moisture Low!";
  } else {
    servo.write(0);
    soilStatus = "Soil Moisture OK";
  }

  // -------- OLED DISPLAY --------
  display.clearDisplay();
  display.setTextSize(1);
  display.setTextColor(WHITE);

  display.setCursor(0, 0);
  display.print("Temp: ");
  display.print(temp);
  display.println(" C");

  display.setCursor(0, 12);
  display.print("Humidity: ");
  display.print(humidity);
  display.println(" %");

  display.setCursor(0, 24);
  display.print("Soil: ");
  display.print(soilPercent);
  display.println(" %");

  display.setCursor(0, 40);
  display.println(soilStatus);

  display.display();

  delay(1500);
}