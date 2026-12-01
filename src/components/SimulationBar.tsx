'use client';

import React from 'react';
import { SIMULATION_PROFILES, SimulationProfile } from '@/lib/simulator';
import { FlaskConical, Play, Pause, Zap } from 'lucide-react';

interface SimulationBarProps {
  currentProfile: SimulationProfile;
  onSelectProfile: (profile: SimulationProfile) => void;
  isPaused: boolean;
  onTogglePause: () => void;
  onGeneratePulse: () => void;
}

export function SimulationBar({
  currentProfile,
  onSelectProfile,
  isPaused,
  onTogglePause,
  onGeneratePulse,
}: SimulationBarProps) {
  return (
    <div className="border border-white/20 bg-[#0A0A0C] p-5 relative">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center size-9 border border-white/15 bg-black text-white">
            <FlaskConical className="size-4" strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-semibold text-white uppercase tracking-wider">
                Hardware Simulator Active
              </span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-white text-black uppercase font-bold">
                Demo Lab
              </span>
            </div>
            <p className="text-[11px] font-mono text-[#8A8F98] uppercase mt-0.5">
              Select water profile to simulate ESP8266 sensor readings
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs">
          <button
            type="button"
            onClick={onTogglePause}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full border border-white/15 bg-black text-white hover:border-white/50 uppercase transition-colors"
          >
            {isPaused ? (
              <Play className="size-3.5" strokeWidth={1.5} />
            ) : (
              <Pause className="size-3.5" strokeWidth={1.5} />
            )}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            type="button"
            onClick={onGeneratePulse}
            className="flex items-center space-x-1.5 px-4 py-1.5 rounded-full bg-white text-black font-semibold uppercase hover:bg-white/90 transition-colors"
            title="Trigger an immediate instant reading"
          >
            <Zap className="size-3.5" strokeWidth={1.5} />
            <span>Ping Pulse</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-4 font-mono text-[11px] tabular-nums">
        {(Object.keys(SIMULATION_PROFILES) as SimulationProfile[]).map((key) => {
          const item = SIMULATION_PROFILES[key];
          const isSelected = currentProfile === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectProfile(key)}
              className={`px-3.5 py-1.5 rounded-full uppercase transition-colors border ${
                isSelected
                  ? 'bg-white text-black border-white font-semibold'
                  : 'bg-black text-[#8A8F98] border-white/15 hover:border-white/45 hover:text-white'
              }`}
            >
              <span>{item.name}</span>
              <span className="ml-1.5 opacity-70">({item.baseTds} ppm)</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
