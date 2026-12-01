'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { DeviceState, PurityMetrics, RawNodeMCUTelemetry } from '@/types/telemetry';
import { CornerCrosshairs } from '@/components/ArchitecturalMarks';

const TOTAL_FRAMES = 130;
const FRAME_WIDTH = 1920;
const FRAME_HEIGHT = 1080;

const getFrameSrc = (index: number) => {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, index));
  return `/frames/purecheck/frame_${String(clamped).padStart(4, '0')}.webp`;
};

interface KeyframeCoord {
  frame: number;
  x: number;
  y: number;
}

interface DevicePartStage {
  id: string;
  label: string;
  title: string;
  description: string;
  spec: string;
  range: [number, number];
  defaultFrame: number;
  side: 'left' | 'right';
  lineEndX: number;
  keyframes: KeyframeCoord[];
}

const DEVICE_STAGES: DevicePartStage[] = [
  {
    id: '01',
    label: 'Processing Base',
    title: 'ESP8266EX & OLED Ring',
    description:
      'NodeMCU 1.0 digitizes Pin A0 at 10-bit resolution, computes TDS and conductivity, and updates the base display.',
    spec: '80 MHz SoC · 10-Bit ADC',
    range: [0.14, 0.32],
    defaultFrame: 102,
    side: 'left',
    lineEndX: 540,
    keyframes: [
      { frame: 130, x: 960, y: 912 },
      { frame: 114, x: 960, y: 924 },
      { frame: 102, x: 960, y: 952 },
      { frame: 92, x: 960, y: 974 },
    ],
  },
  {
    id: '02',
    label: 'Sensing Assembly',
    title: 'Submerged TDS Probe',
    description:
      'Dual electrodes measure aqueous ionic conductance across 0–3.3V using a 30-sample median filter.',
    spec: 'Pin A0 · 30-Sample Median',
    range: [0.32, 0.50],
    defaultFrame: 78,
    side: 'right',
    lineEndX: 1360,
    keyframes: [
      { frame: 92, x: 960, y: 740 },
      { frame: 78, x: 960, y: 780 },
      { frame: 68, x: 960, y: 845 },
    ],
  },
  {
    id: '03',
    label: 'Main Vessel',
    title: '750 ml Borosilicate Chamber',
    description:
      'Brushed stainless shielding transitions seamlessly into the clear sampling vessel.',
    spec: '750 ml Vessel Architecture',
    range: [0.50, 0.68],
    defaultFrame: 56,
    side: 'left',
    lineEndX: 520,
    keyframes: [
      { frame: 68, x: 960, y: 535 },
      { frame: 56, x: 960, y: 605 },
      { frame: 45, x: 960, y: 685 },
    ],
  },
  {
    id: '04',
    label: 'Upper Assembly',
    title: 'Anodized Cap & Status Bar',
    description:
      'Matte housing integrates power regulation and the illuminated telemetry status bar.',
    spec: 'Integrated Status Indicator',
    range: [0.68, 0.85],
    defaultFrame: 30,
    side: 'right',
    lineEndX: 1380,
    keyframes: [
      { frame: 45, x: 960, y: 521 },
      { frame: 30, x: 960, y: 605 },
      { frame: 22, x: 960, y: 622 },
    ],
  },
  {
    id: '05',
    label: 'Modular Coupling',
    title: 'Hermetic Neck Seal',
    description:
      'Precision docking collar isolates electronics from the wet chamber for calibration and service.',
    spec: 'Sealed Docking Interface',
    range: [0.85, 1.01],
    defaultFrame: 6,
    side: 'left',
    lineEndX: 500,
    keyframes: [
      { frame: 22, x: 960, y: 645 },
      { frame: 15, x: 960, y: 695 },
      { frame: 6, x: 960, y: 750 },
      { frame: 1, x: 960, y: 772 },
    ],
  },
];

function interpolateStagePoint(stage: DevicePartStage, frameNum: number): [number, number] {
  const kf = stage.keyframes;
  if (frameNum >= kf[0].frame) return [kf[0].x, kf[0].y];
  if (frameNum <= kf[kf.length - 1].frame) {
    const last = kf[kf.length - 1];
    return [last.x, last.y];
  }
  for (let i = 0; i < kf.length - 1; i++) {
    const a = kf[i];
    const b = kf[i + 1];
    if (frameNum <= a.frame && frameNum >= b.frame) {
      const span = Math.max(1, a.frame - b.frame);
      const t = (a.frame - frameNum) / span;
      return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
    }
  }
  return [kf[0].x, kf[0].y];
}

interface DrawRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface UnifiedBottleShowcaseProps {
  telemetry: RawNodeMCUTelemetry;
  metrics: PurityMetrics;
  deviceState: DeviceState;
  isSimulating: boolean;
  onStartSimulation: () => void;
}

export function UnifiedBottleShowcase({
  telemetry,
  metrics,
  deviceState,
  isSimulating,
  onStartSimulation,
}: UnifiedBottleShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const heroBackTitleRef = useRef<HTMLDivElement>(null);
  const heroForegroundRef = useRef<HTMLDivElement>(null);
  const inspectionHudRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const ringRef = useRef<SVGCircleElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const leaderLineRef = useRef<SVGLineElement>(null);

  const imagesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const loadedSetRef = useRef<Set<number>>(new Set());
  const targetFrameRef = useRef<number>(TOTAL_FRAMES - 1);
  const drawnFrameRef = useRef<number>(-1);
  const drawRectRef = useRef<DrawRect>({ x: 0, y: 0, width: 1280, height: 720 });
  const rafRef = useRef<number | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [inInspectionMode, setInInspectionMode] = useState<boolean>(false);
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [initialReady, setInitialReady] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [drawRect, setDrawRect] = useState<DrawRect>({ x: 0, y: 0, width: 1280, height: 720 });

  const getNearestLoadedImage = useCallback((desiredIdx: number): HTMLImageElement | null => {
    const imgs = imagesRef.current;
    if (imgs[desiredIdx] && loadedSetRef.current.has(desiredIdx)) {
      return imgs[desiredIdx];
    }
    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      const backward = desiredIdx - offset;
      if (backward >= 0 && imgs[backward] && loadedSetRef.current.has(backward)) {
        return imgs[backward];
      }
      const forward = desiredIdx + offset;
      if (forward < TOTAL_FRAMES && imgs[forward] && loadedSetRef.current.has(forward)) {
        return imgs[forward];
      }
    }
    return null;
  }, []);

  const renderCanvas = useCallback(
    (force = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      const idx = targetFrameRef.current;
      if (!force && idx === drawnFrameRef.current) return;

      const img = getNearestLoadedImage(idx);
      if (!img) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.width / dpr;
      const cssH = canvas.height / dpr;
      const rect = drawRectRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, rect.x, rect.y, rect.width, rect.height);
      ctx.restore();

      drawnFrameRef.current = idx;
    },
    [getNearestLoadedImage]
  );

  const scheduleRender = useCallback(
    (force = false) => {
      if (rafRef.current !== null && !force) return;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        renderCanvas(force);
      });
    },
    [renderCanvas]
  );

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const updateSize = () => {
      const bounds = stage.getBoundingClientRect();
      const w = Math.max(1, bounds.width);
      const h = Math.max(1, bounds.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const isPortrait = w / h < 1.1;
      const effectiveSourceW = isPortrait ? FRAME_WIDTH * 0.54 : FRAME_WIDTH;
      const scale = Math.min(w / effectiveSourceW, h / FRAME_HEIGHT);

      const drawW = FRAME_WIDTH * scale;
      const drawH = FRAME_HEIGHT * scale;
      const drawX = (w - drawW) * 0.5;
      const drawY = (h - drawH) * 0.5;

      const nextRect = { x: drawX, y: drawY, width: drawW, height: drawH };
      drawRectRef.current = nextRect;
      setDrawRect(nextRect);
      renderCanvas(true);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stage);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [renderCanvas]);

  useEffect(() => {
    let cancelled = false;

    const heroAndAnchors = [129, 128, 127, 113, 101, 77, 55, 29, 5, 0];
    const upperPool = Array.from({ length: 24 }, (_, i) => TOTAL_FRAMES - 1 - i);
    const prioritySet = new Set<number>([...heroAndAnchors, ...upperPool]);
    const remaining = Array.from({ length: TOTAL_FRAMES }, (_, i) => TOTAL_FRAMES - 1 - i).filter(
      (idx) => !prioritySet.has(idx)
    );
    const orderedQueue = [...Array.from(prioritySet), ...remaining];

    let loadedCount = 0;
    const criticalTarget = Math.min(14, prioritySet.size);
    let criticalLoaded = 0;

    const loadSingleFrame = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.src = getFrameSrc(idx + 1);

        const markDone = () => {
          if (cancelled) {
            resolve();
            return;
          }
          imagesRef.current[idx] = img;
          loadedSetRef.current.add(idx);
          loadedCount++;

          if (prioritySet.has(idx)) {
            criticalLoaded++;
            if (criticalLoaded >= criticalTarget) {
              setInitialReady(true);
            }
          }
          if (idx === targetFrameRef.current || loadedCount === 1) {
            scheduleRender(true);
          }
          setLoadProgress(Math.round((loadedCount / TOTAL_FRAMES) * 100));
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(markDone).catch(markDone);
          } else {
            markDone();
          }
        };
        img.onerror = () => resolve();
      });

    let cursor = 0;
    const CONCURRENCY = 5;

    const runWorker = async () => {
      while (!cancelled && cursor < orderedQueue.length) {
        const nextIdx = orderedQueue[cursor++];
        await loadSingleFrame(nextIdx);
      }
    };

    Promise.all(Array.from({ length: CONCURRENCY }, () => runWorker())).then(() => {
      if (!cancelled) setInitialReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, [scheduleRender]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isReduced = mq.matches;
    setReducedMotion(isReduced);

    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMotionChange);

    if (isReduced) {
      targetFrameRef.current = TOTAL_FRAMES - 1;
      scheduleRender(true);
      return () => mq.removeEventListener('change', onMotionChange);
    }

    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    if (!section) return () => mq.removeEventListener('change', onMotionChange);

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 1024px)',
          isMobile: '(max-width: 1023px)',
        },
        (context) => {
          const isDesktop = Boolean(context.conditions?.isDesktop);
          const scrollDistance = isDesktop ? 3600 : 2400;

          const st = ScrollTrigger.create({
            trigger: section,
            start: 'top top',
            end: `+=${scrollDistance}`,
            pin: true,
            scrub: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;

              const exactFrameFloat = 1 + (1 - p) * (TOTAL_FRAMES - 1);
              const frameIdx = Math.min(
                TOTAL_FRAMES - 1,
                Math.max(0, Math.round(exactFrameFloat - 1))
              );
              if (frameIdx !== targetFrameRef.current) {
                targetFrameRef.current = frameIdx;
                scheduleRender(false);
              }

              const heroExit = Math.min(1, p / 0.16);
              if (heroBackTitleRef.current) {
                heroBackTitleRef.current.style.transform = `translate3d(0, ${-heroExit * 180}px, 0)`;
                heroBackTitleRef.current.style.opacity = `${Math.max(0, 1 - heroExit * 1.2)}`;
              }
              if (heroForegroundRef.current) {
                heroForegroundRef.current.style.transform = `translate3d(0, ${-heroExit * 80}px, 0)`;
                heroForegroundRef.current.style.opacity = `${Math.max(0, 1 - heroExit * 1.45)}`;
              }

              const hudOpacity = Math.min(1, Math.max(0, (p - 0.12) / 0.08));
              if (inspectionHudRef.current) {
                inspectionHudRef.current.style.opacity = `${hudOpacity}`;
              }

              const inspecting = p >= 0.13;
              setInInspectionMode((prev) => (prev !== inspecting ? inspecting : prev));

              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${Math.max(0.01, p)})`;
              }

              let foundIdx = 0;
              for (let i = 0; i < DEVICE_STAGES.length; i++) {
                if (p >= DEVICE_STAGES[i].range[0] && p < DEVICE_STAGES[i].range[1]) {
                  foundIdx = i;
                  break;
                }
                if (p >= DEVICE_STAGES[DEVICE_STAGES.length - 1].range[0]) {
                  foundIdx = DEVICE_STAGES.length - 1;
                }
              }
              setActiveStageIdx((prev) => (prev !== foundIdx ? foundIdx : prev));

              const stage = DEVICE_STAGES[foundIdx];
              const [px, py] = interpolateStagePoint(stage, exactFrameFloat);

              if (ringRef.current) {
                ringRef.current.setAttribute('cx', px.toFixed(1));
                ringRef.current.setAttribute('cy', py.toFixed(1));
              }
              if (dotRef.current) {
                dotRef.current.setAttribute('cx', px.toFixed(1));
                dotRef.current.setAttribute('cy', py.toFixed(1));
              }
              if (leaderLineRef.current) {
                leaderLineRef.current.setAttribute('x1', px.toFixed(1));
                leaderLineRef.current.setAttribute('y1', py.toFixed(1));
                leaderLineRef.current.setAttribute('x2', String(stage.lineEndX));
                leaderLineRef.current.setAttribute('y2', py.toFixed(1));

                const span = Math.max(0.01, stage.range[1] - stage.range[0]);
                const localP = Math.min(1, Math.max(0, (p - stage.range[0]) / span));
                const lineReveal = Math.min(1, localP * 3.5);
                const len = Math.abs(stage.lineEndX - px);
                leaderLineRef.current.style.strokeDasharray = `${len}`;
                leaderLineRef.current.style.strokeDashoffset = `${len * (1 - lineReveal)}`;
              }
            },
          });

          scrollTriggerRef.current = st;
        }
      );
    }, section);

    return () => {
      mq.removeEventListener('change', onMotionChange);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      ctx.revert();
    };
  }, [scheduleRender]);

  const jumpToProgress = (targetP: number, fallbackIdx?: number) => {
    if (reducedMotion || !scrollTriggerRef.current) {
      if (typeof fallbackIdx === 'number') {
        setActiveStageIdx(fallbackIdx);
        setInInspectionMode(true);
        targetFrameRef.current = DEVICE_STAGES[fallbackIdx].defaultFrame - 1;
        scheduleRender(true);
      }
      return;
    }
    const st = scrollTriggerRef.current;
    const targetY = st.start + (st.end - st.start) * targetP;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const activeStage = DEVICE_STAGES[activeStageIdx];
  const initialPoint = interpolateStagePoint(activeStage, activeStage.defaultFrame);
  const hasReading = deviceState.isOnline && telemetry.tds > 0;

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full h-[100dvh] min-h-[620px] bg-[#000000] overflow-hidden select-none"
      aria-label="PureCheck Overview and Device Exploration"
    >
      {/* Lightweight 4-Corner Registration Crosshairs */}
      <CornerCrosshairs tone="dark" insetClass="top-20 bottom-12 left-3 right-3 sm:left-7 sm:right-7" />

      {/* Subtle Concentric CAD Circular Reticle Behind Bottle */}
      <div
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="size-[340px] sm:size-[520px] lg:size-[640px] rounded-full border border-white/[0.06] flex items-center justify-center">
          <div className="size-[220px] sm:size-[340px] lg:size-[430px] rounded-full border border-white/[0.04]" />
        </div>
      </div>

      {/* LAYER 1 (z-10): Monumental Monochrome Wordmark Behind Bottle Contour */}
      <div
        ref={heroBackTitleRef}
        className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none px-4 pb-24 sm:pb-12"
        style={{ willChange: 'transform, opacity' }}
      >
        <h1 className="font-display font-bold uppercase text-[20vw] sm:text-[17vw] lg:text-[15.5vw] leading-[0.82] tracking-[-0.025em] text-white/[0.14] text-center whitespace-nowrap">
          PURECHECK
        </h1>
      </div>

      {/* LAYER 2 (z-20): Transparent RGBA Bottle Canvas + Monochrome SVG Tracking */}
      <div
        id="exploration"
        ref={stageRef}
        className="relative z-20 w-full h-[60dvh] sm:h-[66dvh] lg:h-[100dvh] pt-16 lg:pt-0 overflow-hidden"
      >
        {!initialReady && (
          <img
            src="/frames/purecheck/frame_0130.webp"
            alt="PureCheck smart water monitoring bottle"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none opacity-90"
          />
        )}

        <canvas
          ref={canvasRef}
          className="block w-full h-full max-w-full pointer-events-none"
          style={{ width: '100%', height: '100%' }}
          aria-label={`PureCheck bottle — ${inInspectionMode ? activeStage.title : 'Overview'}`}
        />

        {/* Monochrome Precision Focal Point + 1px Hairline */}
        <svg
          viewBox={`0 0 ${FRAME_WIDTH} ${FRAME_HEIGHT}`}
          className={`absolute pointer-events-none z-30 transition-opacity duration-300 ${
            inInspectionMode || reducedMotion ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            left: `${drawRect.x}px`,
            top: `${drawRect.y}px`,
            width: `${drawRect.width}px`,
            height: `${drawRect.height}px`,
          }}
          aria-hidden="true"
        >
          <circle
            ref={ringRef}
            cx={initialPoint[0]}
            cy={initialPoint[1]}
            r="14"
            fill="none"
            stroke="rgba(255, 255, 255, 0.42)"
            strokeWidth="1.25"
          />
          <circle
            ref={dotRef}
            cx={initialPoint[0]}
            cy={initialPoint[1]}
            r="4"
            fill="#FFFFFF"
          />

          <line
            ref={leaderLineRef}
            x1={initialPoint[0]}
            y1={initialPoint[1]}
            x2={activeStage.lineEndX}
            y2={initialPoint[1]}
            stroke="rgba(255, 255, 255, 0.34)"
            strokeWidth="1"
            className="hidden lg:inline"
          />
        </svg>
      </div>

      {/* LAYER 3 (z-30): Quiet Monochrome Hero Copy */}
      <div
        ref={heroForegroundRef}
        className={`absolute inset-x-0 bottom-20 z-30 max-w-6xl mx-auto px-6 sm:px-10 transition-opacity duration-300 ${
          inInspectionMode ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
        style={{ willChange: 'transform, opacity' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="max-w-sm space-y-1.5">
            <h2 className="font-display text-2xl sm:text-4xl font-bold uppercase text-[#F4F4F5] leading-[0.98] text-balance">
              Pure Water. Engineered with Precision.
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#8A8F98] leading-relaxed text-pretty">
              750 ml smart monitoring vessel with immersed TDS sensing and live ESP8266 telemetry.
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-5 font-mono text-[11px] uppercase tracking-wider tabular-nums">
            <div className="flex items-center space-x-2 text-[#8A8F98]">
              <span
                className={`size-1.5 rounded-full ${
                  deviceState.isOnline ? 'bg-white' : 'bg-white/40'
                }`}
              />
              <span>
                {hasReading ? `${Number(telemetry.tds).toFixed(1)} ppm · ${metrics.purityPercent}%` : 'Standby'}
              </span>
              {!isSimulating && !deviceState.isOnline && (
                <button
                  type="button"
                  onClick={onStartSimulation}
                  className="ml-2 text-white underline underline-offset-4 hover:text-[#8A8F98] transition-colors"
                >
                  Demo
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => jumpToProgress(0.2, 0)}
              className="inline-flex items-center space-x-2 text-white hover:text-[#8A8F98] transition-colors"
            >
              <span>Scroll to discover</span>
              <ArrowDown className="size-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {/* LAYER 4 (z-30): Monochrome Subsystem Editorial Text */}
      <div
        ref={inspectionHudRef}
        className={`pointer-events-none transition-opacity duration-300 ${
          reducedMotion ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`hidden lg:block absolute top-1/2 -translate-y-1/2 z-30 w-[300px] xl:w-[330px] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
            activeStage.side === 'left' ? 'left-10 xl:left-16' : 'right-10 xl:right-16'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center space-x-2.5 font-mono text-[11px] tabular-nums">
              <span className="text-white font-semibold">{activeStage.id}</span>
              <span className="w-4 h-px bg-white/25" />
              <span className="text-[#8A8F98] uppercase tracking-wider">{activeStage.label}</span>
            </div>

            <h3 className="font-display text-3xl xl:text-4xl font-bold uppercase text-[#F4F4F5] leading-[0.98] text-balance">
              {activeStage.title}
            </h3>

            <p className="font-sans text-sm text-[#8A8F98] leading-relaxed text-pretty">
              {activeStage.description}
            </p>

            <div className="pt-2 font-mono text-[11px] text-white/70 uppercase tracking-wider tabular-nums">
              {activeStage.spec}
            </div>
          </div>
        </div>

        <div className="lg:hidden absolute inset-x-5 bottom-14 z-30">
          <div className="border-t border-white/[0.12] pt-3.5 bg-[#000000]/95">
            <div className="flex items-center justify-between font-mono text-[10px] mb-1 uppercase tabular-nums">
              <span className="text-white font-semibold">
                {activeStage.id} · {activeStage.label}
              </span>
              <span className="text-[#8A8F98]">{activeStage.spec}</span>
            </div>
            <h3 className="font-display text-2xl font-bold uppercase text-[#F4F4F5] leading-tight mb-1 text-balance">
              {activeStage.title}
            </h3>
            <p className="font-sans text-xs text-[#8A8F98] leading-relaxed text-pretty">
              {activeStage.description}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Monochrome Progress Rail */}
      <div className="absolute bottom-0 inset-x-0 z-40 bg-[#000000] border-t border-white/[0.1]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-2.5 flex items-center justify-between gap-4">
          <div className="flex-1 flex flex-col gap-2">
            <div className="w-full h-[1px] bg-white/[0.12] overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full bg-white origin-left transition-transform duration-75"
                style={{
                  transform: reducedMotion
                    ? `scaleX(${(activeStageIdx + 1) / DEVICE_STAGES.length})`
                    : 'scaleX(0.01)',
                }}
              />
            </div>

            <div className="grid grid-cols-5 gap-2">
              {DEVICE_STAGES.map((stage, idx) => {
                const isActive = (inInspectionMode || reducedMotion) && idx === activeStageIdx;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() =>
                      jumpToProgress((stage.range[0] + Math.min(1, stage.range[1])) * 0.5, idx)
                    }
                    className={`text-left font-mono text-[10px] uppercase tracking-wider transition-colors truncate tabular-nums ${
                      isActive ? 'text-white' : 'text-[#8A8F98]/60 hover:text-white'
                    }`}
                  >
                    <span className={isActive ? 'text-white font-bold mr-1.5' : 'mr-1.5'}>
                      {stage.id}
                    </span>
                    <span className="hidden sm:inline">{stage.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {!initialReady && (
            <span className="font-mono text-[10px] text-[#8A8F98] tabular-nums shrink-0">
              {loadProgress}%
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
