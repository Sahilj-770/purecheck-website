'use client';

import React from 'react';
import {
  Activity,
  Radio,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Wifi,
  Zap,
  Droplet,
  Gauge,
} from 'lucide-react';
import { DeviceState, PurityMetrics, RawNodeMCUTelemetry, TelemetryPoint } from '@/types/telemetry';
import { SimulationProfile } from '@/lib/simulator';
import { SimulationBar } from '@/components/SimulationBar';
import { ForgeFolio } from '@/components/ForgeFolio';
import { LiveTrendChart } from '@/components/LiveTrendChart';
import { TelemetryGrid } from '@/components/TelemetryGrid';
import { HydrationTracker } from '@/components/HydrationTracker';
import { CornerCrosshairs } from '@/components/ArchitecturalMarks';

interface LiveMonitoringSectionProps {
  telemetry: RawNodeMCUTelemetry;
  metrics: PurityMetrics;
  deviceState: DeviceState;
  history: TelemetryPoint[];
  isSimulating: boolean;
  onToggleSimulating: () => void;
  simulationProfile: SimulationProfile;
  onSelectProfile: (profile: SimulationProfile) => void;
  isSimulationPaused: boolean;
  onTogglePause: () => void;
  onGeneratePulse: () => void;
  onManualOverride: (tds: number, ec: number) => void;
  firebaseActive: boolean;
  onOpenSettings: () => void;
}

export function LiveMonitoringSection({
  telemetry,
  metrics,
  deviceState,
  history,
  isSimulating,
  onToggleSimulating,
  simulationProfile,
  onSelectProfile,
  isSimulationPaused,
  onTogglePause,
  onGeneratePulse,
  onManualOverride,
  firebaseActive,
  onOpenSettings,
}: LiveMonitoringSectionProps) {
  const percentage = Math.min(100, Math.max(0, metrics.purityPercent));

  const renderStatusIcon = () => {
    switch (metrics.category) {
      case 'safe':
        return <ShieldCheck className="size-3.5 text-white" strokeWidth={1.5} />;
      case 'moderate':
        return <AlertTriangle className="size-3.5 text-white/80" strokeWidth={1.5} />;
      case 'unsafe':
        return <AlertOctagon className="size-3.5 text-white/70" strokeWidth={1.5} />;
    }
  };

  return (
    <section
      id="monitoring"
      className="relative w-full bg-[#000000] text-[#F4F4F5] py-28 sm:py-36"
    >
      <CornerCrosshairs tone="dark" />

      <div className="max-w-6xl mx-auto px-6 sm:px-10 space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between pb-8 border-b border-white/[0.12] gap-6">
          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8A8F98] block">
              03 · Live Monitoring
            </span>
            <h2 className="font-display text-5xl sm:text-7xl font-bold uppercase text-white leading-[0.9] text-balance">
              Real-Time Telemetry
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] tabular-nums">
            <div className="flex items-center space-x-2 px-3.5 py-2 rounded-full border border-white/[0.14] bg-[#0A0A0C]">
              <span
                className={`size-1.5 rounded-full ${
                  deviceState.isOnline ? 'bg-white' : 'bg-white/30'
                }`}
              />
              <span className="text-white">{telemetry.deviceName}</span>
              <span className="text-white/25">·</span>
              <span className="text-[#8A8F98]">{deviceState.statusText}</span>
            </div>

            <button
              type="button"
              onClick={onToggleSimulating}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full border uppercase tracking-wider transition-colors ${
                isSimulating
                  ? 'border-white bg-white text-black font-semibold'
                  : 'border-white/[0.16] bg-black text-white hover:border-white/50'
              }`}
            >
              <Radio className="size-3.5" strokeWidth={1.5} />
              <span>{isSimulating ? 'Demo On' : 'Enable Demo Simulation'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="px-4 py-2 rounded-full border border-white/[0.14] bg-black text-[#8A8F98] hover:text-white hover:border-white/40 uppercase tracking-wider transition-colors"
            >
              {firebaseActive ? 'RTDB Connected' : 'Configure RTDB'}
            </button>
          </div>
        </div>

        {isSimulating && (
          <SimulationBar
            currentProfile={simulationProfile}
            onSelectProfile={onSelectProfile}
            isPaused={isSimulationPaused}
            onTogglePause={onTogglePause}
            onGeneratePulse={onGeneratePulse}
          />
        )}

        {/* Monochrome Primary Scientific Readout */}
        <div className="border border-white/[0.14] bg-[#08080A] p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-5 border-b lg:border-b-0 lg:border-r border-white/[0.1] pb-6 lg:pb-0 lg:pr-8">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#8A8F98]">
                <span>Dissolved Solids Index</span>
                <span className="text-white">TDS Benchmark</span>
              </div>

              <div className="flex items-baseline space-x-3 tabular-nums">
                <span className="font-display text-6xl sm:text-7xl font-bold text-white leading-none">
                  {metrics.purityPercent}%
                </span>
                <span className="font-mono text-xs text-[#8A8F98] uppercase">Index</span>
              </div>

              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-white/25 bg-white/[0.04] font-mono text-[11px] uppercase tracking-wider text-white">
                {renderStatusIcon()}
                <span>{metrics.statusBadge}</span>
              </div>

              {/* Monochrome Scale */}
              <div className="space-y-2 pt-1">
                <div className="relative h-1.5 w-full rounded-full bg-white/[0.1] overflow-visible">
                  <div className="h-full w-full flex rounded-full overflow-hidden">
                    <div className="w-[70%] h-full bg-white/15" />
                    <div className="w-[20%] h-full bg-white/35" />
                    <div className="w-[10%] h-full bg-white/75" />
                  </div>
                  <div
                    className="absolute -top-1.5 w-0.5 h-4 bg-white transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"
                    style={{ left: `${percentage}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 font-mono text-[10px] text-[#8A8F98] uppercase tabular-nums">
                  <span>&lt;70% Elevated</span>
                  <span className="text-center">70–89% Moderate</span>
                  <span className="text-right">90–100% Optimal</span>
                </div>
              </div>

              <p className="font-sans text-xs text-[#8A8F98] leading-relaxed text-pretty">
                {metrics.healthRecommendation}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-7 tabular-nums">
              <div>
                <div className="flex items-center space-x-1.5 font-mono text-[10px] text-[#8A8F98] uppercase mb-1.5">
                  <Droplet className="size-3 text-white" strokeWidth={1.5} />
                  <span>TDS Reading</span>
                </div>
                <div className="font-mono text-2xl font-semibold text-white">
                  {Number(telemetry.tds).toFixed(1)}
                  <span className="text-xs text-[#8A8F98] ml-1">ppm</span>
                </div>
                <div className="font-mono text-[10px] text-[#8A8F98] mt-0.5 truncate">
                  {metrics.tdsQuality}
                </div>
              </div>

              <div>
                <div className="flex items-center space-x-1.5 font-mono text-[10px] text-[#8A8F98] uppercase mb-1.5">
                  <Gauge className="size-3 text-white" strokeWidth={1.5} />
                  <span>Conductivity</span>
                </div>
                <div className="font-mono text-2xl font-semibold text-white">
                  {Number(telemetry.ec).toFixed(1)}
                  <span className="text-xs text-[#8A8F98] ml-1">µS/cm</span>
                </div>
                <div className="font-mono text-[10px] text-[#8A8F98] mt-0.5">
                  EC ≈ 2.0 × TDS
                </div>
              </div>

              <div>
                <div className="flex items-center space-x-1.5 font-mono text-[10px] text-[#8A8F98] uppercase mb-1.5">
                  <Zap className="size-3 text-white" strokeWidth={1.5} />
                  <span>Voltage</span>
                </div>
                <div className="font-mono text-2xl font-semibold text-white">
                  {Number(telemetry.voltage).toFixed(2)}
                  <span className="text-xs text-[#8A8F98] ml-1">V</span>
                </div>
                <div className="font-mono text-[10px] text-[#8A8F98] mt-0.5">
                  Pin A0 (3.3V Ref)
                </div>
              </div>

              <div>
                <div className="flex items-center space-x-1.5 font-mono text-[10px] text-[#8A8F98] uppercase mb-1.5">
                  <Wifi className="size-3 text-white" strokeWidth={1.5} />
                  <span>Signal</span>
                </div>
                <div className="font-mono text-2xl font-semibold text-white">
                  {telemetry.rssi}
                  <span className="text-xs text-[#8A8F98] ml-1">dBm</span>
                </div>
                <div className="font-mono text-[10px] text-white/75 mt-0.5">
                  {deviceState.signalStrength} ({deviceState.signalBars}/4)
                </div>
              </div>

              <div>
                <div className="flex items-center space-x-1.5 font-mono text-[10px] text-[#8A8F98] uppercase mb-1.5">
                  <Activity className="size-3 text-[#8A8F98]" strokeWidth={1.5} />
                  <span>Hardness</span>
                </div>
                <div className="font-mono text-2xl font-semibold text-white">
                  {metrics.hardness.caco3Equivalent}
                  <span className="text-xs text-[#8A8F98] ml-1">mg/L</span>
                </div>
                <div className="font-mono text-[10px] text-[#8A8F98] mt-0.5 truncate">
                  {metrics.hardness.category}
                </div>
              </div>

              <div>
                <div className="flex items-center space-x-1.5 font-mono text-[10px] text-[#8A8F98] uppercase mb-1.5">
                  <Activity className="size-3 text-white" strokeWidth={1.5} />
                  <span>Probe State</span>
                </div>
                <div className="font-mono text-lg font-semibold uppercase text-white truncate">
                  {metrics.anomaly.status}
                </div>
                <div className="font-mono text-[10px] text-[#8A8F98] mt-0.5 truncate">
                  {metrics.anomaly.label}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hydrochemistry & Manual Calibration */}
        <ForgeFolio
          telemetry={telemetry}
          deviceState={deviceState}
          history={history}
          onManualOverride={onManualOverride}
        />

        {/* Historical Trend Oscilloscope */}
        <div id="oscilloscope" className="space-y-6 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 border-b border-white/[0.1] gap-4">
            <div>
              <span className="font-mono text-[11px] text-[#8A8F98] uppercase tracking-wider block mb-1.5">
                Historical Trend
              </span>
              <h3 className="font-display text-3xl sm:text-5xl font-bold uppercase text-white leading-none text-balance">
                Live Oscilloscope
              </h3>
            </div>
            <p className="font-sans text-xs text-[#8A8F98] max-w-xs sm:text-right text-pretty">
              30-sample rolling buffer tracking TDS, conductivity, and purity index.
            </p>
          </div>
          <LiveTrendChart history={history} currentTds={telemetry.tds} />
        </div>

        {/* Hardware Registers & Hydration */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start pt-4">
          <div id="hardware" className="xl:col-span-8 space-y-4">
            <TelemetryGrid telemetry={telemetry} deviceState={deviceState} />
          </div>
          <div id="hydration" className="xl:col-span-4">
            <HydrationTracker currentPurity={metrics.purityPercent} />
          </div>
        </div>
      </div>
    </section>
  );
}
