'use client';

import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Terminal, Cpu, ShieldCheck } from 'lucide-react';

interface FirmwareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FirmwareModal({ isOpen, onClose }: FirmwareModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const arduinoCode = `/*
 * PURECHECK - ESP8266 NodeMCU Water Purity Telemetry
 * Architecture: ESP8266EX (NodeMCU v3 / D1 Mini)
 * Probe: Analog TDS Sensor (Pin A0)
 * RTDB Path: /devices/nodemcu_01
 */

#include <ESP8266WiFi.h>
#include <FirebaseESP8266.h>

#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

#define FIREBASE_HOST "purecheck-website-default-rtdb.asia-southeast1.firebasedatabase.app"
#define FIREBASE_AUTH "YOUR_FIREBASE_SECRET_OR_API_KEY"

#define TDS_PIN A0
#define VREF 3.3
#define SCOUNT 30

FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;
int analogBuffer[SCOUNT];

int getMedianNum(int bArray[], int iFilterLen) {
  int bTab[iFilterLen];
  for (byte i = 0; i < iFilterLen; i++) bTab[i] = bArray[i];
  int i, j, bTemp;
  for (j = 0; j < iFilterLen - 1; j++) {
    for (i = 0; i < iFilterLen - j - 1; i++) {
      if (bTab[i] > bTab[i + 1]) {
        bTemp = bTab[i];
        bTab[i] = bTab[i + 1];
        bTab[i + 1] = bTemp;
      }
    }
  }
  return (iFilterLen & 1) ? bTab[(iFilterLen - 1) / 2] : (bTab[iFilterLen / 2] + bTab[iFilterLen / 2 - 1]) / 2;
}

void setup() {
  Serial.begin(115200);
  pinMode(TDS_PIN, INPUT);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }

  config.host = FIREBASE_HOST;
  config.signer.tokens.legacy_token = FIREBASE_AUTH;
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
}

void loop() {
  for (int i = 0; i < SCOUNT; i++) {
    analogBuffer[i] = analogRead(TDS_PIN);
    delay(10);
  }

  float averageVoltage = getMedianNum(analogBuffer, SCOUNT) * (float)VREF / 1024.0;
  float compensationVoltage = averageVoltage / (1.0 + 0.02 * (25.0 - 25.0));

  float tdsValue = (133.42 * compensationVoltage * compensationVoltage * compensationVoltage
                   - 255.86 * compensationVoltage * compensationVoltage
                   + 857.39 * compensationVoltage) * 0.5;
  if (tdsValue < 0) tdsValue = 0;
  float ecValue = tdsValue * 2.0;

  FirebaseJson json;
  json.set("deviceName", "PureCheck-NodeMCU-01");
  json.set("tds", (double)tdsValue);
  json.set("voltage", (double)averageVoltage);
  json.set("ec", (double)ecValue);
  json.set("rssi", WiFi.RSSI());
  json.set("ip", WiFi.localIP().toString());
  json.set("lastSeen", (double)millis());

  Firebase.updateNode(fbdo, "/devices/nodemcu_01", json);
  delay(3000);
}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(arduinoCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="ESP8266 Firmware Source"
    >
      <div className="relative w-full max-w-2xl border border-white/20 bg-[#0A0A0C] p-6 sm:p-8 flex flex-col max-h-[90vh]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 size-8 rounded-full border border-white/15 flex items-center justify-center text-[#8A8F98] hover:text-white hover:border-white/50 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="flex items-center justify-center size-10 border border-white/15 bg-black text-white">
            <Cpu className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              ESP8266 Firmware Source
            </h2>
            <p className="text-[11px] font-mono text-[#8A8F98] uppercase">
              Target Path: <code className="text-white">/devices/nodemcu_01</code>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4 text-xs font-mono">
          <div className="p-2.5 border border-white/[0.12] bg-black">
            <span className="text-[#8A8F98] block uppercase text-[10px]">TDS Probe</span>
            <span className="text-white font-bold">A0 Analog</span>
          </div>
          <div className="p-2.5 border border-white/[0.12] bg-black">
            <span className="text-[#8A8F98] block uppercase text-[10px]">Supply</span>
            <span className="text-white font-bold">3.3V / VIN</span>
          </div>
          <div className="p-2.5 border border-white/[0.12] bg-black">
            <span className="text-[#8A8F98] block uppercase text-[10px]">GND</span>
            <span className="text-white font-bold">Common GND</span>
          </div>
        </div>

        <div className="relative flex-1 overflow-hidden border border-white/[0.14] bg-black">
          <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.1] bg-[#0A0A0C]">
            <span className="text-xs font-mono text-[#8A8F98] flex items-center space-x-1.5 uppercase">
              <Terminal className="w-3.5 h-3.5 text-white" strokeWidth={1.5} />
              <span>PureCheck_NodeMCU.ino</span>
            </span>
            <button
              type="button"
              onClick={copyToClipboard}
              className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white text-black text-[11px] font-mono font-semibold uppercase hover:bg-white/90 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>

          <pre className="p-4 text-xs font-mono text-white/80 overflow-y-auto max-h-[360px] leading-relaxed selection:bg-white selection:text-black">
            {arduinoCode}
          </pre>
        </div>

        <div className="flex items-center justify-between pt-4 text-xs font-mono text-[#8A8F98] uppercase">
          <span className="flex items-center space-x-1.5 text-white">
            <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
            <span>Arduino IDE 2.x Compliant</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-white/20 text-white hover:border-white transition-colors uppercase"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
