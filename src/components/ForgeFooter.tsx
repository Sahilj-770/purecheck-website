'use client';

import React from 'react';
import { ArrowUpRight, Terminal, Database } from 'lucide-react';
import { CornerCrosshairs, CrosshairButton } from '@/components/ArchitecturalMarks';

interface ForgeFooterProps {
  onOpenFirmware: () => void;
  onOpenSettings: () => void;
}

export function ForgeFooter({ onOpenFirmware, onOpenSettings }: ForgeFooterProps) {
  return (
    <footer className="relative w-full bg-[#000000] border-t border-white/[0.1] pt-20 pb-12 text-[#8A8F98]">
      <CornerCrosshairs tone="dark" />

      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <div className="pb-12 border-b border-white/[0.1] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="font-display text-2xl font-bold tracking-[0.06em] text-white uppercase mb-1.5">
              PureCheck
            </div>
            <p className="font-sans text-xs text-[#8A8F98]">
              ESP8266 NodeMCU &amp; Analog TDS Water Quality Telemetry
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <CrosshairButton type="button" variant="invert-dark" onClick={onOpenSettings}>
              <Database className="size-3.5" strokeWidth={1.5} />
              <span>Firebase RTDB</span>
              <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
            </CrosshairButton>

            <CrosshairButton type="button" variant="outline-dark" onClick={onOpenFirmware}>
              <Terminal className="size-3.5" strokeWidth={1.5} />
              <span>ESP8266 Firmware</span>
            </CrosshairButton>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-[#8A8F98] gap-4">
          <span>© {new Date().getFullYear()} PURECHECK. ALL RIGHTS RESERVED.</span>
          <div className="flex items-center space-x-6">
            <a href="#hero" className="hover:text-white transition-colors">Overview</a>
            <a href="#architecture" className="hover:text-white transition-colors">System</a>
            <a href="#monitoring" className="hover:text-white transition-colors">Telemetry</a>
            <a href="#engineering" className="hover:text-white transition-colors">Engineering</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
