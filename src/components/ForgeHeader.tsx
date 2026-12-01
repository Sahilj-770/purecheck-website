'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Terminal, Volume2, VolumeX, X } from 'lucide-react';
import { DeviceState } from '@/types/telemetry';

interface ForgeHeaderProps {
  deviceState: DeviceState;
  deviceName: string;
  isSimulating: boolean;
  onToggleSimulating: () => void;
  onOpenSettings: () => void;
  onOpenFirmware: () => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  firebaseActive: boolean;
}

const NAV_ITEMS = [
  { label: 'Overview', href: '#hero' },
  { label: 'System', href: '#architecture' },
  { label: 'Telemetry', href: '#monitoring' },
  { label: 'Engineering', href: '#engineering' },
];

export function ForgeHeader({
  deviceState,
  deviceName,
  isSimulating,
  onToggleSimulating,
  onOpenSettings,
  onOpenFirmware,
  audioEnabled,
  onToggleAudio,
  firebaseActive,
}: ForgeHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 bg-[#000000]/95 backdrop-blur-md border-b border-white/[0.1]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Wordmark */}
          <a href="#hero" className="font-display text-xl sm:text-2xl font-bold tracking-[0.06em] text-[#F4F4F5] uppercase shrink-0">
            PureCheck
          </a>

          {/* Navigation */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center space-x-8">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8A8F98] hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Circular Outline Controls (Lightweight Style) */}
          <div className="flex items-center space-x-2">
            <div
              className="hidden sm:flex items-center space-x-2 px-3 py-1 rounded-full border border-white/[0.15] font-mono text-[10px] uppercase tracking-wider text-[#8A8F98] tabular-nums"
              title={`${deviceName} — ${deviceState.statusText}`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  deviceState.isOnline ? 'bg-white' : 'bg-white/30'
                }`}
              />
              <span className="text-white/90">{isSimulating ? 'Demo' : firebaseActive ? 'Live' : 'Sync'}</span>
            </div>

            <button
              type="button"
              onClick={onToggleSimulating}
              className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider transition-colors border ${
                isSimulating
                  ? 'bg-white text-black border-white font-semibold'
                  : 'bg-transparent text-white/80 border-white/[0.18] hover:border-white/60 hover:text-white'
              }`}
              title="Toggle Demo Simulation"
            >
              {isSimulating ? 'Sim On' : 'Demo'}
            </button>

            <button
              type="button"
              onClick={onToggleAudio}
              className={`size-8 rounded-full border flex items-center justify-center transition-colors ${
                audioEnabled
                  ? 'border-white bg-white text-black'
                  : 'border-white/[0.18] text-white/75 hover:border-white/60 hover:text-white'
              }`}
              title={audioEnabled ? 'Mute alerts' : 'Enable audio alerts'}
              aria-label="Toggle audio alerts"
            >
              {audioEnabled ? (
                <Volume2 className="size-3.5" strokeWidth={1.5} />
              ) : (
                <VolumeX className="size-3.5" strokeWidth={1.5} />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenFirmware}
              className="hidden sm:flex size-8 rounded-full border border-white/[0.18] items-center justify-center text-white/75 hover:border-white/60 hover:text-white transition-colors"
              title="ESP8266 Firmware"
              aria-label="Open ESP8266 firmware"
            >
              <Terminal className="size-3.5" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="size-8 rounded-full border border-white/[0.18] flex items-center justify-center text-white/75 hover:border-white/60 hover:text-white transition-colors"
              title="Firebase Settings"
              aria-label="Open Firebase settings"
            >
              <Settings className="size-3.5" strokeWidth={1.5} />
            </button>

            {/* Two-Stroke Equal-Sign Menu Button */}
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="md:hidden size-8 rounded-full border border-white/[0.18] flex items-center justify-center text-white hover:border-white/60 transition-colors relative"
              aria-label="Toggle navigation menu"
              aria-expanded={isMenuOpen}
            >
              <span
                className={`absolute w-3.5 h-[1px] bg-current transition-transform duration-300 ${
                  isMenuOpen ? 'rotate-45 translate-y-0' : '-translate-y-1'
                }`}
              />
              <span
                className={`absolute w-3.5 h-[1px] bg-current transition-transform duration-300 ${
                  isMenuOpen ? '-rotate-45 translate-y-0' : 'translate-y-1'
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Monochrome Index Drawer */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#000000] flex flex-col justify-between p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
        >
          <div className="flex items-center justify-between border-b border-white/[0.12] pb-4">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#8A8F98]">
              PURECHECK
            </span>
            <button
              type="button"
              onClick={() => setIsMenuOpen(false)}
              className="size-9 rounded-full border border-white/[0.2] flex items-center justify-center text-white hover:border-white"
              aria-label="Close navigation menu"
            >
              <X className="size-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="space-y-5 py-6">
            {NAV_ITEMS.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className="flex items-baseline space-x-4 font-display text-4xl font-bold uppercase text-white hover:text-[#8A8F98] transition-colors"
              >
                <span className="font-mono text-xs text-[#8A8F98]">0{idx + 1}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>

          <div className="border-t border-white/[0.12] pt-4 flex items-center justify-between text-xs font-mono text-[#8A8F98]">
            <button
              type="button"
              onClick={onToggleSimulating}
              className="text-white uppercase tracking-wider"
            >
              {isSimulating ? 'Demo Active' : 'Enable Demo'}
            </button>
            <div className="flex items-center space-x-5">
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenFirmware();
                }}
                className="hover:text-white uppercase"
              >
                Firmware
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenSettings();
                }}
                className="text-white uppercase"
              >
                Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
