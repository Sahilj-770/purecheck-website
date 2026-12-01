'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const TOTAL_FRAMES = 130;
const FRAME_WIDTH = 1920;
const FRAME_HEIGHT = 1080;

const getFrameSrc = (index: number) => {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, index));
  return `/frames/purecheck/frame_${String(clamped).padStart(4, '0')}.webp`;
};

interface HighlightStage {
  id: string;
  tag: string;
  title: string;
  description: string;
  spec: string;
  range: [number, number];
  defaultFrame: number;
  side: 'left' | 'right';
  /** Coordinates in 1920x1080 source frame space */
  targetRect: { x: number; y: number; w: number; h: number };
  /** SVG leader line start (on target edge) and elbow (toward annotation) */
  anchor: [number, number];
  elbow: [number, number];
  subHighlight?: { x: number; y: number; w: number; h: number };
}

const STAGES: HighlightStage[] = [
  {
    id: '01',
    tag: 'ENTRY // CHASSIS',
    title: 'Modular Head Alignment',
    description:
      'Upper monitoring module descends onto the machined neck collar, seating internal signal contacts and housing seals.',
    spec: 'ARCHITECTURE: 3-STAGE MODULAR',
    range: [0.0, 0.12],
    defaultFrame: 8,
    side: 'right',
    targetRect: { x: 650, y: 235, w: 620, h: 480 },
    anchor: [1270, 445],
    elbow: [1420, 445],
  },
  {
    id: '02',
    tag: 'UPPER ASSEMBLY',
    title: 'Anodized Cap & Status Bar',
    description:
      'Matte octagonal housing integrates power regulation and a warm amber status bar to signal active sampling.',
    spec: 'STATUS: AMBER INDICATOR BAR',
    range: [0.12, 0.25],
    defaultFrame: 28,
    side: 'left',
    targetRect: { x: 690, y: 185, w: 540, h: 410 },
    anchor: [690, 470],
    elbow: [500, 470],
    subHighlight: { x: 838, y: 534, w: 244, h: 32 },
  },
  {
    id: '03',
    tag: 'ISOLATION COUPLING',
    title: 'Hermetic Seal Interface',
    description:
      'Precision collar separates upper electronics from the wet chamber, shielding analog lines from condensation.',
    spec: 'ISOLATION: SEALED NECK COLLAR',
    range: [0.25, 0.40],
    defaultFrame: 44,
    side: 'right',
    targetRect: { x: 715, y: 420, w: 490, h: 175 },
    anchor: [1205, 505],
    elbow: [1400, 505],
  },
  {
    id: '04',
    tag: 'MAIN VESSEL',
    title: 'Containment Vessel & Shield',
    description:
      'Brushed metallic sleeve transitions into the transparent 750 ml observation chamber for direct fluid inspection.',
    spec: 'VESSEL VOLUME: 750 ML',
    range: [0.40, 0.56],
    defaultFrame: 62,
    side: 'left',
    targetRect: { x: 735, y: 390, w: 450, h: 315 },
    anchor: [735, 540],
    elbow: [515, 540],
  },
  {
    id: '05',
    tag: 'SENSING ASSEMBLY',
    title: 'Submerged Analog TDS Probe',
    description:
      'Dual immersed electrodes measure aqueous ionic conductance across a 0–3.3V analog input range.',
    spec: 'INPUT: PIN A0 // 30-SAMPLE MEDIAN',
    range: [0.56, 0.74],
    defaultFrame: 84,
    side: 'right',
    targetRect: { x: 820, y: 580, w: 280, h: 270 },
    anchor: [1100, 715],
    elbow: [1375, 715],
  },
  {
    id: '06',
    tag: 'PROCESSING SYSTEM',
    title: 'ESP8266EX Acquisition Base',
    description:
      'NodeMCU 1.0 (ESP-12E, 80 MHz) digitizes probe voltage via 10-bit ADC, computes TDS & EC, and drives the OLED ring.',
    spec: 'MCU: ESP8266EX // 10-BIT ADC',
    range: [0.74, 0.89],
    defaultFrame: 105,
    side: 'left',
    targetRect: { x: 780, y: 838, w: 360, h: 148 },
    anchor: [780, 912],
    elbow: [535, 912],
    subHighlight: { x: 888, y: 878, w: 144, h: 58 },
  },
  {
    id: '07',
    tag: 'FINAL COMPOSITION',
    title: 'Complete Telemetry Instrument',
    description:
      'Synchronizes TDS, voltage, EC, and Wi-Fi RSSI every 3 seconds to Firebase RTDB (/devices/nodemcu_01).',
    spec: 'TELEMETRY: 3S CYCLE // 802.11 B/G/N',
    range: [0.89, 1.01],
    defaultFrame: 130,
    side: 'right',
    targetRect: { x: 760, y: 52, w: 400, h: 948 },
    anchor: [1160, 500],
    elbow: [1395, 500],
  },
];

interface DrawRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function BottleScrollSequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgOverlayRef = useRef<SVGSVGElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const leaderLineRef = useRef<SVGPolylineElement>(null);

  const imagesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const loadedSetRef = useRef<Set<number>>(new Set());
  const targetFrameRef = useRef<number>(0);
  const drawnFrameRef = useRef<number>(-1);
  const drawRectRef = useRef<DrawRect>({ x: 0, y: 0, width: 1280, height: 720 });
  const rafRef = useRef<number | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [initialReady, setInitialReady] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [drawRect, setDrawRect] = useState<DrawRect>({ x: 0, y: 0, width: 1280, height: 720 });

  // Find nearest decoded frame so fast scrubbing never flashes blank
  const getNearestLoadedImage = useCallback((desiredIdx: number): HTMLImageElement | null => {
    const imgs = imagesRef.current;
    if (imgs[desiredIdx] && loadedSetRef.current.has(desiredIdx)) {
      return imgs[desiredIdx];
    }
    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      const forward = desiredIdx + offset;
      if (forward < TOTAL_FRAMES && imgs[forward] && loadedSetRef.current.has(forward)) {
        return imgs[forward];
      }
      const backward = desiredIdx - offset;
      if (backward >= 0 && imgs[backward] && loadedSetRef.current.has(backward)) {
        return imgs[backward];
      }
    }
    return null;
  }, []);

  const renderCanvas = useCallback(
    (force = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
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
      ctx.fillStyle = '#08090A';
      ctx.fillRect(0, 0, cssW, cssH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, rect.x, rect.y, rect.width, rect.height);

      // Soft studio edge vignette blending frame borders seamlessly into #08090A
      const edgeGrad = ctx.createRadialGradient(
        rect.x + rect.width * 0.5,
        rect.y + rect.height * 0.5,
        Math.min(rect.width, rect.height) * 0.28,
        rect.x + rect.width * 0.5,
        rect.y + rect.height * 0.5,
        Math.max(rect.width, rect.height) * 0.64
      );
      edgeGrad.addColorStop(0, 'rgba(8, 9, 10, 0)');
      edgeGrad.addColorStop(0.82, 'rgba(8, 9, 10, 0.35)');
      edgeGrad.addColorStop(1, 'rgba(8, 9, 10, 0.96)');
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, cssW, cssH);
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

  // Measure canvas stage & keep exact 16:9 image placement synced with SVG overlay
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

      // Contain scaling preserves the entire bottle vertical silhouette across all screen aspect ratios
      const scale = Math.min(w / FRAME_WIDTH, h / FRAME_HEIGHT);
      const drawW = FRAME_WIDTH * scale;
      const drawH = FRAME_HEIGHT * scale;
      const drawX = (w - drawW) * 0.5;
      const drawY = (h - drawH) * 0.5;

      const nextRect = { x: drawX, y: drawY, width: drawW, height: drawH };
      drawRectRef.current = nextRect;
      setDrawRect(nextRect);
      scheduleRender(true);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [scheduleRender]);

  // Progressive intelligent preloader (anchors + entry frames first, then remaining frames in throttled batches)
  useEffect(() => {
    let cancelled = false;

    const anchorFrames = [0, 14, 27, 43, 61, 83, 104, 129];
    const earlyFrames = Array.from({ length: 20 }, (_, i) => i);
    const prioritySet = new Set<number>([...anchorFrames, ...earlyFrames]);
    const remainingFrames = Array.from({ length: TOTAL_FRAMES }, (_, i) => i).filter(
      (idx) => !prioritySet.has(idx)
    );
    const orderedQueue = [...Array.from(prioritySet), ...remainingFrames];

    let loadedCount = 0;
    const criticalTarget = Math.min(18, prioritySet.size);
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

    // Throttled worker pool (concurrency = 5) avoids saturating mobile/desktop connections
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

  // Reduced-motion detection + GSAP ScrollTrigger setup
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isReduced = mq.matches;
    setReducedMotion(isReduced);

    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMotionChange);

    if (isReduced) {
      targetFrameRef.current = STAGES[activeStageIdx].defaultFrame - 1;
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
          const scrollDistance = isDesktop ? 4200 : 2600;

          const st = ScrollTrigger.create({
            trigger: section,
            start: 'top top',
            end: `+=${scrollDistance}`,
            pin: true,
            scrub: 0.25,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;

              // Map normalized scroll progress [0..1] directly to frame index [0..129]
              const frameIdx = Math.min(
                TOTAL_FRAMES - 1,
                Math.max(0, Math.round(p * (TOTAL_FRAMES - 1)))
              );
              if (frameIdx !== targetFrameRef.current) {
                targetFrameRef.current = frameIdx;
                scheduleRender(false);
              }

              // Update scrub track width directly in DOM (zero React re-renders)
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${Math.max(0.01, p)})`;
              }

              // Resolve active stage index and only update React state on boundary crossing
              let foundIdx = STAGES.length - 1;
              for (let i = 0; i < STAGES.length; i++) {
                if (p >= STAGES[i].range[0] && p < STAGES[i].range[1]) {
                  foundIdx = i;
                  break;
                }
              }
              setActiveStageIdx((prev) => (prev !== foundIdx ? foundIdx : prev));

              // Animate SVG leader line draw-in smoothly within current stage
              const stage = STAGES[foundIdx];
              const stageSpan = Math.max(0.01, stage.range[1] - stage.range[0]);
              const localProgress = Math.min(1, Math.max(0, (p - stage.range[0]) / stageSpan));
              const lineReveal = Math.min(1, localProgress * 3.2);
              if (leaderLineRef.current) {
                const len = 600;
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

  // Allow jumping to a specific chapter (both in reduced-motion mode and interactive scrub mode)
  const jumpToStage = (idx: number) => {
    const stage = STAGES[idx];
    if (!stage) return;

    if (reducedMotion || !scrollTriggerRef.current) {
      setActiveStageIdx(idx);
      targetFrameRef.current = stage.defaultFrame - 1;
      scheduleRender(true);
      return;
    }

    const st = scrollTriggerRef.current;
    const midProgress = (stage.range[0] + Math.min(1, stage.range[1])) * 0.5;
    const targetScrollY = st.start + (st.end - st.start) * midProgress;
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  };

  const activeStage = STAGES[activeStageIdx];
  const { targetRect: tr, anchor, elbow, subHighlight } = activeStage;

  // Compute diagonal leader extension from elbow point
  const leaderEndX = activeStage.side === 'right' ? elbow[0] + 75 : elbow[0] - 75;
  const leaderPoints = `${anchor[0]},${anchor[1]} ${elbow[0]},${elbow[1]} ${leaderEndX},${elbow[1]}`;

  return (
    <section
      id="exploration"
      ref={sectionRef}
      className="relative w-full h-screen min-h-[620px] bg-[#08090A] border-b border-[#23272F] overflow-hidden select-none"
      aria-label="PureCheck Interactive Product Exploration"
    >
      {/* Top Telemetry & Stage Header */}
      <div className="relative z-30 max-w-[1440px] mx-auto px-4 sm:px-8 pt-5 sm:pt-7 flex items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#E87200] uppercase font-semibold">
            02 // PRODUCT EXPLORATION
          </span>
          <span className="hidden md:inline font-mono text-[10px] text-[#8E95A5] uppercase">
            SCROLL-SYNCHRONIZED HARDWARE TEARDOWN
          </span>
        </div>

        <div className="flex items-center space-x-4 font-mono text-[11px]">
          {!initialReady && (
            <span className="text-[#E87200] uppercase tracking-wider">
              BUFFERING {loadProgress}%
            </span>
          )}
          <span className="text-[#F4F5F7] font-bold">
            {activeStage.id} <span className="text-[#8E95A5] font-normal">/ 0{STAGES.length}</span>
          </span>
        </div>
      </div>

      {/* Main Viewport Stage */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 h-[calc(100vh-140px)] flex flex-col lg:block min-w-0">
        {/* Canvas & Aligned SVG Overlay Container */}
        <div
          ref={stageRef}
          className="relative w-full min-w-0 h-[46vh] sm:h-[52vh] lg:h-full overflow-hidden"
        >
          {/* Fallback static frame before JS canvas paints or if image sequence is loading */}
          {!initialReady && (
            <img
              src="/frames/purecheck/frame_0001.webp"
              alt="PureCheck smart water monitoring bottle"
              className="absolute inset-0 w-full h-full object-contain opacity-60 pointer-events-none"
            />
          )}

          <canvas
            ref={canvasRef}
            className="block w-full h-full max-w-full"
            style={{ width: '100%', height: '100%' }}
            aria-label={`PureCheck bottle visualization — ${activeStage.title}`}
          />

          {/* Pixel-Accurate SVG Component Highlight Overlay */}
          <svg
            ref={svgOverlayRef}
            viewBox={`0 0 ${FRAME_WIDTH} ${FRAME_HEIGHT}`}
            className="absolute pointer-events-none z-20"
            style={{
              left: `${drawRect.x}px`,
              top: `${drawRect.y}px`,
              width: `${drawRect.width}px`,
              height: `${drawRect.height}px`,
            }}
            aria-hidden="true"
          >
            <defs>
              <filter id="purecheck-subtle-glow" x="-15%" y="-15%" width="130%" height="130%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Primary Restraint Highlight Box */}
            <rect
              x={tr.x}
              y={tr.y}
              width={tr.w}
              height={tr.h}
              fill="rgba(232, 114, 0, 0.035)"
              stroke="#E87200"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              className="transition-all duration-500 ease-out"
            />

            {/* Precision Corner Brackets */}
            <g stroke="#E87200" strokeWidth="2.5" fill="none" filter="url(#purecheck-subtle-glow)">
              {/* Top-left */}
              <path d={`M ${tr.x} ${tr.y + 24} L ${tr.x} ${tr.y} L ${tr.x + 24} ${tr.y}`} />
              {/* Top-right */}
              <path d={`M ${tr.x + tr.w - 24} ${tr.y} L ${tr.x + tr.w} ${tr.y} L ${tr.x + tr.w} ${tr.y + 24}`} />
              {/* Bottom-left */}
              <path d={`M ${tr.x} ${tr.y + tr.h - 24} L ${tr.x} ${tr.y + tr.h} L ${tr.x + 24} ${tr.y + tr.h}`} />
              {/* Bottom-right */}
              <path
                d={`M ${tr.x + tr.w - 24} ${tr.y + tr.h} L ${tr.x + tr.w} ${tr.y + tr.h} L ${tr.x + tr.w} ${
                  tr.y + tr.h - 24
                }`}
              />
            </g>

            {/* Secondary Focused Sub-Component Frame (Amber Bar / OLED Display) */}
            {subHighlight && (
              <rect
                x={subHighlight.x}
                y={subHighlight.y}
                width={subHighlight.w}
                height={subHighlight.h}
                fill="rgba(232, 114, 0, 0.08)"
                stroke="#FFA033"
                strokeWidth="1.5"
              />
            )}

            {/* Leader Line & Target Anchor Node (Desktop) */}
            <g className="hidden lg:inline">
              <circle cx={anchor[0]} cy={anchor[1]} r="5" fill="#08090A" stroke="#E87200" strokeWidth="2" />
              <polyline
                ref={leaderLineRef}
                points={leaderPoints}
                fill="none"
                stroke="#E87200"
                strokeWidth="1.75"
                strokeDasharray="600"
                strokeDashoffset="0"
              />
              <circle cx={leaderEndX} cy={elbow[1]} r="3" fill="#E87200" />
            </g>
          </svg>

          {/* Desktop Left & Right Technical Callout Panels (Outside Bottle Silhouette) */}
          <div className="hidden lg:block pointer-events-none">
            <div
              key={activeStage.id}
              className={`absolute top-1/2 -translate-y-1/2 w-[310px] xl:w-[340px] z-30 pointer-events-auto transition-all duration-300 ${
                activeStage.side === 'left' ? 'left-0 xl:left-4' : 'right-0 xl:right-4'
              }`}
            >
              <div className="bg-[#0D0F12]/95 border border-[#23272F] p-6 relative">
                {/* Corner ticks */}
                <span className="absolute -top-px -left-px w-2.5 h-2.5 border-t-2 border-l-2 border-[#E87200]" />
                <span className="absolute -bottom-px -right-px w-2.5 h-2.5 border-b-2 border-r-2 border-[#E87200]" />

                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#E87200] font-bold uppercase">
                    [{activeStage.id}] {activeStage.tag}
                  </span>
                  <span className="w-1.5 h-1.5 bg-[#E87200]" />
                </div>

                <h3 className="font-display text-3xl font-black text-[#F4F5F7] uppercase tracking-tight leading-[0.95] mb-3">
                  {activeStage.title}
                </h3>

                <p className="font-sans text-sm text-[#8E95A5] leading-relaxed mb-4">
                  {activeStage.description}
                </p>

                <div className="pt-3 border-t border-[#23272F] font-mono text-[10px] tracking-wider text-[#F4F5F7] uppercase">
                  {activeStage.spec}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Readable Annotation Panel (Below Bottle — Never Overflows) */}
        <div className="lg:hidden mt-3 shrink-0 flex flex-col justify-between bg-[#0D0F12] border border-[#23272F] p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#E87200] font-bold uppercase">
                [{activeStage.id}] {activeStage.tag}
              </span>
              <span className="font-mono text-[10px] text-[#8E95A5] uppercase">
                {activeStage.spec}
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-black text-[#F4F5F7] uppercase tracking-tight leading-none mb-2">
              {activeStage.title}
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[#8E95A5] leading-relaxed">
              {activeStage.description}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Progress Track & Stage Selector */}
      <div className="absolute bottom-0 inset-x-0 z-30 bg-[#08090A]/95 border-t border-[#23272F]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3 flex flex-col gap-2">
          {/* Thin Scrub Bar */}
          <div className="w-full h-[2px] bg-[#23272F] overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full bg-[#E87200] origin-left transition-transform duration-75"
              style={{
                transform: reducedMotion
                  ? `scaleX(${(activeStageIdx + 1) / STAGES.length})`
                  : 'scaleX(0.01)',
              }}
            />
          </div>

          {/* Stage Quick-Jump Markers */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {STAGES.map((stage, idx) => {
              const isActive = idx === activeStageIdx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => jumpToStage(idx)}
                  className={`text-left py-1 px-1.5 sm:px-2 border transition-colors font-mono text-[9px] sm:text-[10px] uppercase truncate ${
                    isActive
                      ? 'border-[#E87200] bg-[#E87200]/10 text-[#F4F5F7]'
                      : 'border-transparent text-[#8E95A5] hover:text-[#F4F5F7]'
                  }`}
                >
                  <span className="text-[#E87200] font-bold mr-1">{stage.id}</span>
                  <span className="hidden md:inline">{stage.tag}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
