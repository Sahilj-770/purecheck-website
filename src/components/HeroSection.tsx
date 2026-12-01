'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown } from 'lucide-react';
import { DeviceState, PurityMetrics, RawNodeMCUTelemetry } from '@/types/telemetry';

interface HeroSectionProps {
  telemetry: RawNodeMCUTelemetry;
  metrics: PurityMetrics;
  deviceState: DeviceState;
  isSimulating: boolean;
  onStartSimulation: () => void;
}

export function HeroSection({
  telemetry,
  metrics,
  deviceState,
  isSimulating,
  onStartSimulation,
}: HeroSectionProps) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const hasReading = deviceState.isOnline && telemetry.tds > 0;

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative w-full min-h-[calc(100vh-4rem)] bg-[#08090A] border-b border-[#23272F] overflow-hidden flex flex-col justify-between"
    >
      {/* Main Hero Grid */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 pt-10 sm:pt-14 lg:pt-16 pb-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Editorial Typography (7 cols) */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8 relative z-20">
          <div className="hero-reveal flex items-center space-x-3 font-mono text-[11px] uppercase tracking-[0.2em]">
            <span className="w-2 h-2 bg-[#E87200]" />
            <span className="text-[#E87200] font-semibold">01 // INSTRUMENT LAUNCH</span>
            <span className="text-[#23272F]">|</span>
            <span className="text-[#8E95A5]">ESP8266 + ANALOG TDS TELEMETRY</span>
          </div>

          <div className="space-y-2">
            <p className="hero-reveal font-display text-2xl sm:text-3xl font-bold tracking-[0.06em] text-[#E87200] uppercase">
              PURECHECK
            </p>
            <h1 className="hero-reveal font-display text-6xl sm:text-7xl md:text-8xl xl:text-[112px] font-black uppercase text-[#F4F5F7] tracking-[-0.02em] leading-[0.88]">
              PURE WATER.
              <br />
              ENGINEERED WITH
              <br />
              PRECISION.
            </h1>
          </div>

          <p className="hero-reveal font-sans text-base sm:text-lg text-[#8E95A5] max-w-xl leading-relaxed">
            An integrated 750 ml smart monitoring vessel pairing an immersed analog TDS conductance
            probe with ESP8266EX signal acquisition and real-time Firebase telemetry.
          </p>

          {/* Actions & Live Snapshot */}
          <div className="hero-reveal flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#exploration"
              className="inline-flex items-center space-x-2.5 px-6 py-3.5 bg-[#E87200] text-[#08090A] font-mono text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#FFA033] transition-colors"
            >
              <span>EXPLORE HARDWARE</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </a>

            <a
              href="#monitoring"
              className="inline-flex items-center space-x-2.5 px-6 py-3.5 border border-[#23272F] bg-[#0D0F12] text-[#F4F5F7] font-mono text-xs font-bold uppercase tracking-[0.16em] hover:border-[#E87200] transition-colors"
            >
              <span>LIVE TELEMETRY</span>
            </a>

            {!isSimulating && !deviceState.isOnline && (
              <button
                type="button"
                onClick={onStartSimulation}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E95A5] hover:text-[#E87200] underline underline-offset-4 transition-colors px-2 py-2"
              >
                RUN DEMO STREAM
              </button>
            )}
          </div>

          {/* Understated Live Telemetry Readout Strip */}
          <div className="hero-reveal grid grid-cols-3 gap-px bg-[#23272F] border border-[#23272F] max-w-xl">
            <div className="bg-[#0D0F12] p-3 sm:p-4">
              <span className="font-mono text-[10px] text-[#8E95A5] uppercase block">NODE STATUS</span>
              <span className="font-mono text-xs sm:text-sm font-bold text-[#F4F5F7] uppercase mt-1 block">
                {deviceState.isOnline ? 'LIVE STREAM' : 'STANDBY'}
              </span>
            </div>
            <div className="bg-[#0D0F12] p-3 sm:p-4">
              <span className="font-mono text-[10px] text-[#8E95A5] uppercase block">TDS / EC</span>
              <span className="font-mono text-xs sm:text-sm font-bold text-[#E87200] uppercase mt-1 block">
                {hasReading ? `${Number(telemetry.tds).toFixed(1)} PPM` : '0.0 PPM'}
              </span>
            </div>
            <div className="bg-[#0D0F12] p-3 sm:p-4">
              <span className="font-mono text-[10px] text-[#8E95A5] uppercase block">INDEX</span>
              <span className="font-mono text-xs sm:text-sm font-bold text-[#F4F5F7] uppercase mt-1 block">
                {hasReading ? `${metrics.purityPercent}% PURE` : 'AWAITING'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Bottle Product Centerpiece (5 cols) */}
        <div className="lg:col-span-5 relative flex items-center justify-center">
          <div className="hero-reveal relative w-full max-w-[540px] aspect-[4/3] sm:aspect-square lg:aspect-[4/4.6] border border-[#23272F] bg-[#08090A] overflow-hidden">
            {/* Corner Reticles */}
            <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#E87200] z-20" />
            <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#E87200] z-20" />
            <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#E87200] z-20" />
            <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#E87200] z-20" />

            {/* Studio Bottle Frame */}
            <img
              src="/frames/purecheck/frame_0130.webp"
              alt="PureCheck precision smart water monitoring bottle"
              className="w-full h-full object-cover object-center scale-[1.18] sm:scale-[1.12]"
            />

            {/* Vignette Blending */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(8,9,10,0) 42%, rgba(8,9,10,0.88) 100%)',
              }}
            />

            {/* Technical Caption Tag */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#8E95A5] z-20">
              <span>VESSEL // 750ML</span>
              <span className="text-[#E87200]">PIN A0 PROBE</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Cue */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-4 border-t border-[#23272F] flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#8E95A5]">
        <span>PURECHECK // IOT WATER TELEMETRY</span>
        <a
          href="#exploration"
          className="inline-flex items-center space-x-2 text-[#F4F5F7] hover:text-[#E87200] transition-colors"
        >
          <span>SCROLL TO EXPLORE HARDWARE</span>
          <ArrowDown className="w-3 h-3 text-[#E87200]" />
        </a>
      </div>
    </section>
  );
}
