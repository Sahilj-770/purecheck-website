'use client';

import React, { useState } from 'react';
import { RawNodeMCUTelemetry, DeviceState } from '@/types/telemetry';
import { computeHydrochemicalDerivations } from '@/lib/waterQuality';
import { Droplet, Zap, Thermometer, Sliders, Activity, ShieldCheck } from 'lucide-react';

interface ForgeFolioProps {
  telemetry: RawNodeMCUTelemetry;
  deviceState: DeviceState;
  history: { tds: number; ec: number; time: string }[];
  onManualOverride?: (tds: number, ec: number) => void;
}

export function ForgeFolio({ telemetry, deviceState, history, onManualOverride }: ForgeFolioProps) {
  const [manualMode, setManualMode] = useState(false);
  const [manualTds, setManualTds] = useState(telemetry.tds || 85);
  const [manualTemp, setManualTemp] = useState(25.0);

  const activeTds = manualMode ? manualTds : telemetry.tds;
  const activeTemp = manualMode ? manualTemp : 25.0;
  const activeEc = Number((manualMode ? manualTds * 2.0 : telemetry.ec).toFixed(1));

  const tempCoeff = 1.0 + 0.02 * (activeTemp - 25.0);
  const compensatedTds = Number((activeTds / tempCoeff).toFixed(1));
  const derived = computeHydrochemicalDerivations(compensatedTds, activeEc, activeTemp);

  const renderRadialGauge = (value: number, max: number, unit: string, label: string) => {
    const radius = 42;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.min(1, Math.max(0, value / max));
    const strokeDashoffset = circumference - progress * (circumference * 0.75);

    return (
      <div className="flex flex-col items-center justify-center relative p-3">
        <svg className="w-28 h-28 transform -rotate-135" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="6"
            strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
            strokeLinecap="round"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pt-2 tabular-nums">
          <span className="font-mono text-xl font-bold text-white">{value}</span>
          <span className="text-[9px] font-mono text-[#8A8F98] uppercase tracking-wider">{unit}</span>
        </div>

        <span className="text-[10px] font-mono text-[#8A8F98] uppercase tracking-widest mt-1">
          {label}
        </span>
      </div>
    );
  };

  const renderSparkline = (dataPoints: number[], height = 36) => {
    if (!dataPoints || dataPoints.length < 2) {
      return (
        <div className="h-9 w-full flex items-center justify-center text-[10px] font-mono text-[#8A8F98] border border-dashed border-white/[0.12]">
          Streaming Buffer Standby
        </div>
      );
    }

    const min = Math.min(...dataPoints);
    const max = Math.max(...dataPoints) || 1;
    const range = max - min || 1;
    const width = 160;

    const points = dataPoints
      .map((val, idx) => {
        const x = (idx / (dataPoints.length - 1)) * width;
        const y = height - ((val - min) / range) * (height - 6) - 3;
        return `${x},${y}`;
      })
      .join(' ');

    return (
      <svg className="w-full h-9 overflow-visible" viewBox={`0 0 ${width} ${height}`}>
        <polyline fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" points={points} />
      </svg>
    );
  };

  const tdsHistory = history.map((h) => h.tds);
  const ecHistory = history.map((h) => h.ec);

  return (
    <div id="featured-profile" className="w-full space-y-12 pt-4">
      <div className="space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between pb-6 border-b border-white/[0.1] gap-6">
          <div>
            <span className="font-mono text-[11px] text-[#8A8F98] uppercase tracking-wider block mb-1.5">
              Hydrochemical Derivations
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase text-white leading-none">
              Water Chemistry Profile
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setManualMode(false)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full border uppercase tracking-wider transition-colors ${
                !manualMode
                  ? 'bg-white text-black border-white font-semibold'
                  : 'bg-black text-[#8A8F98] border-white/[0.14] hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Live Stream</span>
              {deviceState.isOnline && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setManualMode(true);
                setManualTds(telemetry.tds > 0 ? telemetry.tds : 124.5);
              }}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full border uppercase tracking-wider transition-colors ${
                manualMode
                  ? 'bg-white text-black border-white font-semibold'
                  : 'bg-black text-[#8A8F98] border-white/[0.14] hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Manual Calibration</span>
            </button>
          </div>
        </div>

        {/* Real-Time Sensor Telemetry */}
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.1]">
            <div className="flex items-center space-x-3">
              <span className="px-2.5 py-0.5 border border-white/[0.16] text-white font-mono text-[10px] uppercase">
                01
              </span>
              <h3 className="text-xl sm:text-2xl font-display font-bold text-white uppercase">
                Sensor Channels
              </h3>
            </div>
            <span className="text-xs font-mono text-[#8A8F98] uppercase hidden sm:inline-block">
              {manualMode ? 'Manual Calibration Active' : deviceState.statusText}
            </span>
          </div>

          {manualMode && (
            <div className="p-5 border border-white/25 bg-[#08080A] space-y-4">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-white font-semibold uppercase flex items-center space-x-2">
                  <Sliders className="w-4 h-4" strokeWidth={1.5} />
                  <span>Interactive Hydro-Simulation Controls</span>
                </span>
                <span className="text-[#8A8F98] text-[11px] hidden sm:inline">
                  Adjust sliders to recalculate parameters
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1 font-mono tabular-nums">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-[#8A8F98]">
                    <span>TDS INPUT:</span>
                    <span className="text-white font-bold">{manualTds} ppm</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    step="5"
                    value={manualTds}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setManualTds(val);
                      if (onManualOverride) onManualOverride(val, val * 2.0);
                    }}
                    className="w-full accent-white bg-white/10 h-1.5 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#8A8F98]">
                    <span>0 ppm</span>
                    <span>500 ppm (BIS Limit)</span>
                    <span>1000 ppm</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-[#8A8F98]">
                    <span>WATER TEMPERATURE:</span>
                    <span className="text-white font-bold">{manualTemp.toFixed(1)}°C (Ref: 25°C)</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="45"
                    step="0.5"
                    value={manualTemp}
                    onChange={(e) => setManualTemp(Number(e.target.value))}
                    className="w-full accent-white bg-white/10 h-1.5 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#8A8F98]">
                    <span>5°C</span>
                    <span>25°C Reference</span>
                    <span>45°C</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="border border-white/[0.12] bg-[#08080A] p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-white">
                  <Droplet className="w-4 h-4" strokeWidth={1.5} />
                  <span className="font-mono text-xs font-semibold uppercase">Total Dissolved Solids</span>
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 border border-white/[0.14] text-[#8A8F98]">
                  ADC A0
                </span>
              </div>

              {renderRadialGauge(compensatedTds, 1000, 'ppm', 'TDS Concentration')}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#8A8F98]">
                  <span>BUFFER SPARKLINE</span>
                  <span>{history.length} SAMPLES</span>
                </div>
                {renderSparkline(tdsHistory)}
              </div>
            </div>

            <div className="border border-white/[0.12] bg-[#08080A] p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-white">
                  <Zap className="w-4 h-4" strokeWidth={1.5} />
                  <span className="font-mono text-xs font-semibold uppercase">Conductivity</span>
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 border border-white/[0.14] text-[#8A8F98]">
                  µS/cm
                </span>
              </div>

              {renderRadialGauge(activeEc, 2000, 'µS/cm', 'Electrical Conductivity')}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#8A8F98]">
                  <span>EC WAVEFORM</span>
                  <span>3S CADENCE</span>
                </div>
                {renderSparkline(ecHistory)}
              </div>
            </div>

            <div className="border border-white/[0.12] bg-[#08080A] p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-white">
                  <Thermometer className="w-4 h-4" strokeWidth={1.5} />
                  <span className="font-mono text-xs font-semibold uppercase">Temp Compensation</span>
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 border border-white/[0.14] text-[#8A8F98]">
                  25°C REF
                </span>
              </div>

              {renderRadialGauge(activeTemp, 50, '°C', 'Reference Temp')}

              <div className="p-3 border border-white/[0.1] bg-black text-[11px] font-mono text-[#8A8F98] space-y-1 tabular-nums">
                <div className="flex justify-between">
                  <span>TEMP COEFF (β):</span>
                  <span className="text-white font-bold">{tempCoeff.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span>FORMULA:</span>
                  <span className="text-white">TDS / (1 + 0.02·ΔT)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Derived Hydrochemical Calculations */}
        <div className="space-y-6 pt-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.1]">
            <div className="flex items-center space-x-3">
              <span className="px-2.5 py-0.5 border border-white/[0.16] text-white font-mono text-[10px] uppercase">
                02
              </span>
              <h3 className="text-xl sm:text-2xl font-display font-bold text-white uppercase">
                Derived Water Chemistry
              </h3>
            </div>
            <span className="text-xs font-mono text-[#8A8F98] uppercase hidden sm:inline-block">
              WHO &amp; BIS IS 10500 Formulas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 tabular-nums">
            <div className="border border-white/[0.12] bg-[#08080A] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-white uppercase">1. EC Factor (k)</span>
                <span className="text-[10px] font-mono text-[#8A8F98]">ION MATRIX</span>
              </div>
              <div className="text-2xl font-mono font-bold text-white">
                {derived.ecConversionFactor}{' '}
                <span className="text-xs text-[#8A8F98] font-normal">ppm / (µS/cm)</span>
              </div>
              <code className="block p-2.5 border border-white/[0.08] bg-black text-[11px] font-mono text-[#8A8F98]">
                k = TDS / EC (0.50–0.70)
              </code>
            </div>

            <div className="border border-white/[0.12] bg-[#08080A] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-white uppercase">2. Salinity</span>
                <span className="text-[10px] font-mono text-[#8A8F98]">PSU INDEX</span>
              </div>
              <div className="text-2xl font-mono font-bold text-white">
                {derived.salinityPsu}{' '}
                <span className="text-xs text-[#8A8F98] font-normal">ppt / PSU</span>
              </div>
              <code className="block p-2.5 border border-white/[0.08] bg-black text-[11px] font-mono text-[#8A8F98]">
                Salinity (ppt) = TDS × 0.001
              </code>
            </div>

            <div className="border border-white/[0.12] bg-[#08080A] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-white uppercase">3. Water Hardness</span>
                <span className="text-[10px] font-mono text-[#8A8F98]">{derived.hardnessClassification}</span>
              </div>
              <div className="flex items-baseline space-x-3">
                <span className="text-2xl font-mono font-bold text-white">
                  {derived.hardnessMgL} <span className="text-xs text-[#8A8F98] font-normal">mg/L</span>
                </span>
                <span className="text-sm font-mono text-[#8A8F98]">{derived.hardnessGpg} GPG</span>
              </div>
              <code className="block p-2.5 border border-white/[0.08] bg-black text-[11px] font-mono text-[#8A8F98]">
                CaCO₃ = TDS × 0.65
              </code>
            </div>

            <div className="border border-white/[0.12] bg-[#08080A] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-white uppercase">4. Resistivity</span>
                <span className="text-[10px] font-mono text-[#8A8F98]">IMPEDANCE</span>
              </div>
              <div className="text-2xl font-mono font-bold text-white">
                {derived.resistivityKOhmCm}{' '}
                <span className="text-xs text-[#8A8F98] font-normal">kΩ·cm</span>
              </div>
              <code className="block p-2.5 border border-white/[0.08] bg-black text-[11px] font-mono text-[#8A8F98]">
                ρ = 1,000 / EC
              </code>
            </div>

            <div className="border border-white/[0.12] bg-[#08080A] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-white uppercase">5. Ionic Strength</span>
                <span className="text-[10px] font-mono text-[#8A8F98]">RUSSELL APPROX</span>
              </div>
              <div className="text-2xl font-mono font-bold text-white">
                {derived.ionicStrengthMolL}{' '}
                <span className="text-xs text-[#8A8F98] font-normal">mol/L</span>
              </div>
              <code className="block p-2.5 border border-white/[0.08] bg-black text-[11px] font-mono text-[#8A8F98]">
                I ≈ 2.5 × 10⁻⁵ × TDS
              </code>
            </div>

            <div className="border border-white/[0.12] bg-[#08080A] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-white uppercase">6. Osmotic Pressure</span>
                <span className="text-[10px] font-mono text-[#8A8F98]">VAN &apos;T HOFF</span>
              </div>
              <div className="text-2xl font-mono font-bold text-white">
                {derived.osmoticPressureBar}{' '}
                <span className="text-xs text-[#8A8F98] font-normal">bar</span>
              </div>
              <code className="block p-2.5 border border-white/[0.08] bg-black text-[11px] font-mono text-[#8A8F98]">
                Π = (TDS / M) · R · T · i
              </code>
            </div>
          </div>

          <div className="p-6 border border-white/[0.14] bg-[#08080A] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-white" strokeWidth={1.5} />
                <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  7. TDS Accord: WHO / BIS IS 10500:2012
                </span>
              </div>
              <p className="text-xs font-mono text-[#8A8F98] leading-relaxed max-w-2xl">
                {derived.whoBisStatus.description} Acceptable TDS limit &le; 500 ppm; TDS alone does
                not verify microbiological safety.
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end font-mono">
              <span className="text-xs font-bold px-3.5 py-1.5 rounded-full border border-white/30 bg-white text-black uppercase tracking-wider">
                {derived.whoBisStatus.tier}
              </span>
              <span className="text-[10px] text-[#8A8F98] mt-2">
                {derived.whoBisStatus.compliant ? 'WITHIN TDS GUIDELINE (NON-MICROBIAL)' : 'EXCEEDS TDS LIMIT'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
