'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Terminal, ArrowUpRight } from 'lucide-react';
import { CornerCrosshairs, CrosshairButton } from '@/components/ArchitecturalMarks';

interface EngineeringSectionProps {
  onOpenFirmware: () => void;
}

const HARDWARE_SPECS = [
  { param: 'Microcontroller', value: 'ESP8266EX (NodeMCU 1.0)', note: '80 MHz · Wi-Fi 802.11 b/g/n' },
  { param: 'Analog Front-End', value: 'Pin A0 Single-Ended ADC', note: '10-bit resolution · 3.3V VREF' },
  { param: 'Signal Filtering', value: '30-Sample Moving Median', note: '40 ms cadence · outlier rejection' },
  { param: 'Temp Compensation', value: 'β = 0.02 / °C (25.0°C Ref)', note: 'V_comp = V_avg / (1 + 0.02·ΔT)' },
  { param: 'TDS Polynomial', value: 'Cubic Fit × 0.5', note: '(133.42V³ − 255.86V² + 857.39V) × 0.5' },
  { param: 'Conductivity Scale', value: 'EC = TDS × 2.0 µS/cm', note: '0.5 conversion factor' },
  { param: 'Transmission Rate', value: '3,000 ms Telemetry Loop', note: 'Firebase RTDB & HTTP POST' },
  { param: 'Watchdog Timeout', value: '15 s Stale Heartbeat Cutoff', note: 'Clears stale readings offline' },
];

export function EngineeringSection({ onOpenFirmware }: EngineeringSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || !sectionRef.current) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.eng-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="engineering"
      ref={sectionRef}
      className="relative w-full bg-[#ECEEEF] text-[#0A0A0B] py-28 sm:py-36"
    >
      <CornerCrosshairs tone="light" />

      <div className="max-w-6xl mx-auto px-6 sm:px-10 space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 border-b border-black/15 gap-6">
          <div className="space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B] block">
              04 · The Engineering
            </span>
            <h2 className="font-display text-5xl sm:text-7xl font-bold uppercase text-[#0A0A0B] leading-[0.9] text-balance">
              Hardware &amp; Calibration
            </h2>
          </div>

          <CrosshairButton type="button" variant="invert-light" onClick={onOpenFirmware}>
            <Terminal className="size-3.5" strokeWidth={1.5} />
            <span>Firmware Source</span>
            <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
          </CrosshairButton>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: High-Contrast Schematic on Light Surface */}
          <div className="eng-reveal lg:col-span-5 border border-black/15 bg-white/60 p-6 space-y-5">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase text-[#52525B]">
              <span className="text-[#0A0A0B] font-semibold">Signal Schematic</span>
              <span>NodeMCU 1.0</span>
            </div>

            <svg
              viewBox="0 0 460 260"
              className="w-full h-auto bg-[#F5F5F6] border border-black/10"
              role="img"
              aria-label="ESP8266 NodeMCU to Analog TDS Sensor schematic"
            >
              <rect x="24" y="48" width="136" height="164" fill="#FFFFFF" stroke="rgba(0,0,0,0.22)" strokeWidth="1" />
              <text x="38" y="72" fill="#0A0A0B" fontSize="10" fontFamily="monospace" fontWeight="700">
                ANALOG TDS
              </text>
              <text x="38" y="88" fill="#52525B" fontSize="9" fontFamily="monospace">
                Probe Module
              </text>
              <line x1="24" y1="104" x2="160" y2="104" stroke="rgba(0,0,0,0.12)" />
              <text x="38" y="130" fill="#0A0A0B" fontSize="10" fontFamily="monospace">VOUT (Sig)</text>
              <text x="38" y="162" fill="#0A0A0B" fontSize="10" fontFamily="monospace">VCC (+)</text>
              <text x="38" y="194" fill="#52525B" fontSize="10" fontFamily="monospace">GND (-)</text>

              <rect x="280" y="34" width="156" height="192" fill="#0A0A0B" stroke="#0A0A0B" strokeWidth="1" />
              <text x="294" y="58" fill="#FFFFFF" fontSize="11" fontFamily="monospace" fontWeight="700">
                ESP8266EX
              </text>
              <text x="294" y="74" fill="#8A8F98" fontSize="9" fontFamily="monospace">
                NodeMCU ESP-12E
              </text>
              <line x1="280" y1="90" x2="436" y2="90" stroke="rgba(255,255,255,0.14)" />
              <text x="294" y="130" fill="#FFFFFF" fontSize="10" fontFamily="monospace">Pin A0 (ADC)</text>
              <text x="294" y="162" fill="#D4D4D8" fontSize="10" fontFamily="monospace">Pin 3V3</text>
              <text x="294" y="194" fill="#8A8F98" fontSize="10" fontFamily="monospace">Pin GND</text>

              <line x1="160" y1="126" x2="280" y2="126" stroke="#0A0A0B" strokeWidth="1.75" />
              <line x1="160" y1="158" x2="280" y2="158" stroke="rgba(0,0,0,0.45)" strokeWidth="1" strokeDasharray="4 3" />
              <line x1="160" y1="190" x2="280" y2="190" stroke="rgba(0,0,0,0.3)" strokeWidth="1" />
            </svg>

            <div className="font-mono text-[11px] text-[#52525B] space-y-1 tabular-nums pt-1">
              <div className="text-[#0A0A0B] font-semibold uppercase">Transfer Function</div>
              <code className="block text-[#0A0A0B]">V_avg = median(A0[30]) × (3.3 / 1024)</code>
              <code className="block text-[#52525B]">TDS = (133.42·Vc³ − 255.86·Vc² + 857.39·Vc) × 0.5</code>
            </div>
          </div>

          {/* Right: Clean Spec Table */}
          <div className="eng-reveal lg:col-span-7 divide-y divide-black/15 border-y border-black/15">
            {HARDWARE_SPECS.map((spec) => (
              <div
                key={spec.param}
                className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline tabular-nums"
              >
                <div className="sm:col-span-4 font-mono text-xs uppercase text-[#52525B]">
                  {spec.param}
                </div>
                <div className="sm:col-span-4 font-sans text-sm font-semibold text-[#0A0A0B]">
                  {spec.value}
                </div>
                <div className="sm:col-span-4 font-mono text-[11px] text-[#52525B]">
                  {spec.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Calm Scientific Measurement Scope Disclosure */}
        <div className="eng-reveal border-l-2 border-[#0A0A0B] pl-5 sm:pl-6 py-1 max-w-3xl space-y-1.5">
          <h3 className="font-mono text-[11px] font-bold text-[#0A0A0B] uppercase tracking-wider">
            Measurement Scope &amp; Potability Limitation
          </h3>
          <p className="font-sans text-sm text-[#52525B] leading-relaxed text-pretty">
            PureCheck measures Total Dissolved Solids (TDS) and derived Electrical Conductivity (EC).
            TDS benchmarks (WHO / BIS IS 10500) quantify dissolved inorganic salts and minerals, but
            TDS readings alone cannot establish that water is microbiologically safe or fully potable.
            Conductivity sensing does not detect bacteria, viruses, protozoa, heavy metals, or
            non-ionic organic contaminants.
          </p>
        </div>
      </div>
    </section>
  );
}
