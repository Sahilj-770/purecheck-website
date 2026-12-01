'use client';

import React from 'react';
import { Zap, Gauge, Wifi, Cpu, Clock, Network } from 'lucide-react';
import { RawNodeMCUTelemetry, DeviceState } from '@/types/telemetry';

interface TelemetryGridProps {
  telemetry: RawNodeMCUTelemetry;
  deviceState: DeviceState;
}

export function TelemetryGrid({ telemetry, deviceState }: TelemetryGridProps) {
  const formatLastSeen = (timestamp: number) => {
    if (!timestamp) return 'NEVER';
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 5) return 'SYNCED (JUST NOW)';
    if (seconds < 60) return `${seconds}S AGO`;
    const mins = Math.floor(seconds / 60);
    if (mins < 60) return `${mins}M AGO`;
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-white/[0.12] gap-2">
        <span className="text-white text-xs font-mono uppercase font-semibold">
          ESP8266 Sensor ADC &amp; Network Diagnostics
        </span>
        <span className="text-[11px] font-mono text-[#8A8F98] border border-white/[0.14] px-3 py-1 bg-black">
          PATH: /devices/nodemcu_01
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 tabular-nums">
        <div className="border border-white/[0.12] bg-[#08080A] p-4">
          <div className="flex items-center justify-between text-[#8A8F98] text-[10px] font-mono uppercase mb-2">
            <span>Voltage</span>
            <Zap className="size-3.5 text-white" strokeWidth={1.5} />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {Number(telemetry.voltage).toFixed(2)}
            <span className="text-xs text-[#8A8F98] ml-1">V</span>
          </div>
          <div className="text-[10px] font-mono text-[#8A8F98] mt-1 uppercase">ADC Pin: A0</div>
        </div>

        <div className="border border-white/[0.12] bg-[#08080A] p-4">
          <div className="flex items-center justify-between text-[#8A8F98] text-[10px] font-mono uppercase mb-2">
            <span>EC Conduct</span>
            <Gauge className="size-3.5 text-white" strokeWidth={1.5} />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {Number(telemetry.ec).toFixed(1)}
            <span className="text-xs text-[#8A8F98] ml-1">µS/cm</span>
          </div>
          <div className="text-[10px] font-mono text-[#8A8F98] mt-1 uppercase">Scale: 2.0x TDS</div>
        </div>

        <div className="border border-white/[0.12] bg-[#08080A] p-4">
          <div className="flex items-center justify-between text-[#8A8F98] text-[10px] font-mono uppercase mb-2">
            <span>Wi-Fi RSSI</span>
            <Wifi className="size-3.5 text-white" strokeWidth={1.5} />
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {telemetry.rssi}
            <span className="text-xs text-[#8A8F98] ml-1">dBm</span>
          </div>
          <div className="text-[10px] font-mono text-white/80 mt-1 uppercase">
            {deviceState.signalStrength} ({deviceState.signalBars}/4)
          </div>
        </div>

        <div className="border border-white/[0.12] bg-[#08080A] p-4">
          <div className="flex items-center justify-between text-[#8A8F98] text-[10px] font-mono uppercase mb-2">
            <span>LAN IP</span>
            <Network className="size-3.5 text-white" strokeWidth={1.5} />
          </div>
          <div className="text-base font-mono font-bold text-white truncate" title={telemetry.ip}>
            {telemetry.ip || '192.168.1.104'}
          </div>
          <div className="text-[10px] font-mono text-[#8A8F98] mt-2 uppercase">Station Mode</div>
        </div>

        <div className="border border-white/[0.12] bg-[#08080A] p-4">
          <div className="flex items-center justify-between text-[#8A8F98] text-[10px] font-mono uppercase mb-2">
            <span>Heartbeat</span>
            <Clock className="size-3.5 text-white" strokeWidth={1.5} />
          </div>
          <div className="text-sm font-mono font-bold text-white truncate">
            {formatLastSeen(telemetry.lastSeen)}
          </div>
          <div className="text-[10px] font-mono text-[#8A8F98] mt-2 uppercase">
            {deviceState.isOnline ? 'Polling OK' : 'Offline'}
          </div>
        </div>

        <div className="border border-white/[0.12] bg-[#08080A] p-4">
          <div className="flex items-center justify-between text-[#8A8F98] text-[10px] font-mono uppercase mb-2">
            <span>SoC Arch</span>
            <Cpu className="size-3.5 text-white" strokeWidth={1.5} />
          </div>
          <div className="text-base font-mono font-bold text-white">ESP8266EX</div>
          <div className="text-[10px] font-mono text-[#8A8F98] mt-2 uppercase">80MHz XTAL</div>
        </div>
      </div>
    </div>
  );
}
