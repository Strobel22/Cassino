// ==========================================
// PANCREAS ARTIFICIAL COM 2 LEDS
// ==========================================

const int sensorPin = A0;
const int pumpPin   = 11;

const int ledVermelho = 12;
const int ledVerde    = 13;

// AJUSTAR DEPOIS DOS TESTES
int threshold = 300;

void setup() {
  pinMode(sensorPin, INPUT);
  pinMode(pumpPin, OUTPUT);

  pinMode(ledVermelho, OUTPUT);
  pinMode(ledVerde, OUTPUT);

  // Estado inicial
  digitalWrite(pumpPin, LOW);
  digitalWrite(ledVermelho, LOW);
  digitalWrite(ledVerde, HIGH); // começa normal
}

void loop() {
  int sensorValue = analogRead(sensorPin);

  if (sensorValue > threshold) {
    // GLICOSE ALTA
    digitalWrite(pumpPin, HIGH);       // liga bomba
    digitalWrite(ledVermelho, HIGH);   // vermelho ON
    digitalWrite(ledVerde, LOW);       // verde OFF
  } else {
    // GLICOSE NORMAL
    digitalWrite(pumpPin, LOW);        // desliga bomba
    digitalWrite(ledVermelho, LOW);    // vermelho OFF
    digitalWrite(ledVerde, HIGH);      // verde ON
  }

  delay(200);
}