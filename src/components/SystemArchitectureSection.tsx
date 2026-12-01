'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CornerCrosshairs } from '@/components/ArchitecturalMarks';

interface PipelineStage {
  step: string;
  stage: string;
  title: string;
  detail: string;
  metric: string;
}

const PIPELINE: PipelineStage[] = [
  {
    step: '01',
    stage: 'Transduction',
    title: 'Immersed TDS Probe',
    detail:
      'Dual electrodes inside the vessel measure ionic conductance proportional to dissolved solids.',
    metric: '0–3.3V Analog',
  },
  {
    step: '02',
    stage: 'Acquisition',
    title: 'ESP8266 NodeMCU A0',
    detail:
      'Pin A0 samples analog voltage every 40 ms into a 30-point median filter to remove electrical noise.',
    metric: '10-Bit ADC · 30-Pt Median',
  },
  {
    step: '03',
    stage: 'Computation',
    title: 'Polynomial Calibration',
    detail:
      'Temperature-compensated voltage maps through the cubic TDS equation and scales to conductivity.',
    metric: 'TDS (ppm) & EC (µS/cm)',
  },
  {
    step: '04',
    stage: 'Transport',
    title: 'Firebase RTDB Sync',
    detail:
      'Every 3 seconds the NodeMCU pushes JSON telemetry to /devices/nodemcu_01 or /api/telemetry.',
    metric: '3s Interval · 802.11 Wi-Fi',
  },
  {
    step: '05',
    stage: 'Interface',
    title: 'Live Console',
    detail:
      'WebSocket listeners update live registers, rolling 30-point graphs, and derived hydrochemistry.',
    metric: '15s Watchdog',
  },
];

export function SystemArchitectureSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || !sectionRef.current) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('.arch-node', {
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
      id="architecture"
      ref={sectionRef}
      className="relative w-full bg-[#ECEEEF] text-[#0A0A0B] py-28 sm:py-36"
    >
      <CornerCrosshairs tone="light" />

      <div className="max-w-6xl mx-auto px-6 sm:px-10 space-y-16">
        {/* Centered Editorial Title (Lightweight Rhythm) */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B] block">
            02 · System Architecture
          </span>
          <h2 className="font-display text-5xl sm:text-7xl font-bold uppercase text-[#0A0A0B] leading-[0.9] text-balance">
            How It Works
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#52525B] leading-relaxed text-pretty">
            Five deterministic stages move raw aqueous conductance from the immersed electrodes to
            your real-time telemetry console.
          </p>
        </div>

        <div className="border-y border-black/15 grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-black/15">
          {PIPELINE.map((item) => (
            <div
              key={item.step}
              className="arch-node py-8 md:px-6 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-8"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                  <span className="text-[#0A0A0B] font-bold">{item.step}</span>
                  <span className="text-[#52525B] uppercase">{item.stage}</span>
                </div>

                <h3 className="font-display text-2xl font-bold uppercase text-[#0A0A0B] leading-tight text-balance">
                  {item.title}
                </h3>

                <p className="font-sans text-sm text-[#52525B] leading-relaxed text-pretty">
                  {item.detail}
                </p>
              </div>

              <div className="font-mono text-[11px] text-[#0A0A0B]/75 tabular-nums pt-3 border-t border-black/10">
                {item.metric}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
