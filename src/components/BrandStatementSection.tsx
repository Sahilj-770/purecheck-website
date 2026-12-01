'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CornerCrosshairs, CrosshairButton } from '@/components/ArchitecturalMarks';
import { ArrowUpRight } from 'lucide-react';

interface BrandStatementSectionProps {
  onOpenSettings?: () => void;
}

export function BrandStatementSection({ onOpenSettings }: BrandStatementSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || !sectionRef.current || !imageRef.current) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        imageRef.current,
        { y: 20, scale: 1.04 },
        {
          y: -14,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="statement"
      ref={sectionRef}
      className="relative w-full bg-[#ECEEEF] py-20 sm:py-32 px-5 sm:px-10 overflow-hidden"
    >
      {/* Lightweight BannerCTA Signature: Inset Opaque Black Card Framed by Large + Crosshairs */}
      <div className="relative max-w-6xl mx-auto p-4 sm:p-8">
        <CornerCrosshairs tone="light" size={34} insetClass="inset-0" />

        <div className="relative bg-[#000000] text-[#F4F4F5] px-6 sm:px-14 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center overflow-hidden">
          <div className="lg:col-span-6 space-y-6 relative z-10">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8A8F98] block">
              05 · PureCheck Philosophy
            </span>
            <h2 className="font-display text-5xl sm:text-7xl font-bold uppercase text-white leading-[0.9] text-balance">
              Pure Water.
              <br />
              Pure Life.
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#8A8F98] max-w-md leading-relaxed text-pretty">
              Transparent hardware telemetry, calibrated sensing, and open-architecture
              instrumentation built into every drop.
            </p>
            <div className="pt-2">
              {onOpenSettings ? (
                <CrosshairButton type="button" variant="invert-dark" onClick={onOpenSettings}>
                  <span>Configure Telemetry</span>
                  <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
                </CrosshairButton>
              ) : (
                <a href="#monitoring" className="inline-block">
                  <CrosshairButton type="button" variant="invert-dark">
                    <span>Open Telemetry</span>
                    <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
                  </CrosshairButton>
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full bg-[#000000] overflow-hidden">
              <img
                ref={imageRef}
                src="/frames/purecheck/frame_0130.webp"
                alt="PureCheck completed vessel assembly"
                loading="lazy"
                className="w-full h-full object-contain object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
