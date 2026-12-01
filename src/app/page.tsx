'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ForgeHeader } from '@/components/ForgeHeader';
import { UnifiedBottleShowcase } from '@/components/UnifiedBottleShowcase';
import { SystemArchitectureSection } from '@/components/SystemArchitectureSection';
import { LiveMonitoringSection } from '@/components/LiveMonitoringSection';
import { EngineeringSection } from '@/components/EngineeringSection';
import { BrandStatementSection } from '@/components/BrandStatementSection';
import { ForgeFooter } from '@/components/ForgeFooter';
import { FirebaseConfigModal } from '@/components/FirebaseConfigModal';
import { FirmwareModal } from '@/components/FirmwareModal';
import { RawNodeMCUTelemetry, TelemetryPoint } from '@/types/telemetry';
import { calculateWaterPurity, evaluateDeviceState } from '@/lib/waterQuality';
import { subscribeToDevice, isFirebaseConfigured } from '@/lib/firebase';
import { generateSimulatedTelemetry, SimulationProfile } from '@/lib/simulator';

export default function Home() {
  const [telemetry, setTelemetry] = useState<RawNodeMCUTelemetry>({
    deviceName: 'PureCheck-NodeMCU-01',
    tds: 0.0,
    voltage: 0.0,
    ec: 0.0,
    rssi: 0,
    ip: 'Awaiting Hardware',
    lastSeen: 0,
  });

  const [history, setHistory] = useState<TelemetryPoint[]>([]);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationProfile, setSimulationProfile] = useState<SimulationProfile>('spring');
  const [isSimulationPaused, setIsSimulationPaused] = useState<boolean>(false);
  const [firebaseActive, setFirebaseActive] = useState<boolean>(true);

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isFirmwareOpen, setIsFirmwareOpen] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);

  const playAlertChime = useCallback(
    (category: 'safe' | 'moderate' | 'unsafe') => {
      if (!audioEnabled || typeof window === 'undefined') return;
      try {
        const audioCtx = new (window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (category === 'unsafe') {
          osc.frequency.setValueAtTime(440, audioCtx.currentTime);
          osc.frequency.setValueAtTime(330, audioCtx.currentTime + 0.15);
          gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.4);
        } else {
          osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
          osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.12);
          gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.3);
        }
      } catch {
        // Audio context might be restricted before interaction
      }
    },
    [audioEnabled]
  );

  const handleNewTelemetry = useCallback((data: RawNodeMCUTelemetry) => {
    const safeTelemetry: RawNodeMCUTelemetry = {
      ...data,
      lastSeen: data.lastSeen && data.lastSeen > 1600000000000 ? data.lastSeen : Date.now(),
    };
    setTelemetry(safeTelemetry);
    const metrics = calculateWaterPurity(data.tds, data.voltage, data.ec);
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    setHistory((prev) => {
      const newPoint: TelemetryPoint = {
        time: timeStr,
        timestamp: Date.now(),
        tds: data.tds,
        ec: data.ec,
        voltage: data.voltage,
        purity: metrics.purityPercent,
      };
      return [...prev, newPoint].slice(-30);
    });
  }, []);

  useEffect(() => {
    const configured = isFirebaseConfigured();
    setFirebaseActive(configured);

    let unsubscribeFirebase: (() => void) | null = null;
    if (configured) {
      setIsSimulating(false);
      unsubscribeFirebase = subscribeToDevice(
        'nodemcu_01',
        (liveData) => {
          handleNewTelemetry(liveData);
        },
        (error) => {
          console.warn('Firebase waiting for live hardware telemetry:', error);
        }
      );
    }

    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch('/api/telemetry', { cache: 'no-store' });
        if (res.ok) {
          const apiData: RawNodeMCUTelemetry = await res.json();
          if (apiData && apiData.lastSeen && apiData.lastSeen > 0) {
            handleNewTelemetry(apiData);
          }
        }
      } catch {
        // silent
      }
    }, 2000);

    return () => {
      if (unsubscribeFirebase) unsubscribeFirebase();
      clearInterval(pollInterval);
    };
  }, [handleNewTelemetry]);

  useEffect(() => {
    if (!isSimulating || isSimulationPaused) return;

    if (history.length === 0) {
      const initialPoints: TelemetryPoint[] = [];
      const now = Date.now();
      for (let i = 10; i >= 0; i--) {
        const pointTime = new Date(now - i * 3000);
        const sim = generateSimulatedTelemetry(simulationProfile);
        const metrics = calculateWaterPurity(sim.tds, sim.voltage, sim.ec);
        initialPoints.push({
          time: pointTime.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          timestamp: now - i * 3000,
          tds: sim.tds,
          ec: sim.ec,
          voltage: sim.voltage,
          purity: metrics.purityPercent,
        });
      }
      setHistory(initialPoints);
    }

    const interval = setInterval(() => {
      const simulatedData = generateSimulatedTelemetry(simulationProfile);
      handleNewTelemetry(simulatedData);
    }, 2800);

    return () => clearInterval(interval);
  }, [isSimulating, isSimulationPaused, simulationProfile, history.length, handleNewTelemetry]);

  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 2000);
    return () => clearInterval(timer);
  }, []);

  // Weighted Lenis smooth scroll synchronized with GSAP ScrollTrigger
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);

  const deviceState = evaluateDeviceState(telemetry);

  const effectiveTelemetry: RawNodeMCUTelemetry = deviceState.isOnline
    ? telemetry
    : {
        ...telemetry,
        tds: 0.0,
        voltage: 0.0,
        ec: 0.0,
        rssi: 0,
      };

  const purityMetrics = calculateWaterPurity(
    effectiveTelemetry.tds,
    effectiveTelemetry.voltage,
    effectiveTelemetry.ec
  );

  const startDemoSimulation = () => {
    setIsSimulating(true);
    setIsSimulationPaused(false);
    const immediate = generateSimulatedTelemetry(simulationProfile);
    handleNewTelemetry(immediate);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#000000]">
      <ForgeHeader
        deviceState={deviceState}
        deviceName={effectiveTelemetry.deviceName}
        isSimulating={isSimulating}
        onToggleSimulating={() => setIsSimulating((prev) => !prev)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenFirmware={() => setIsFirmwareOpen(true)}
        audioEnabled={audioEnabled}
        onToggleAudio={() => setAudioEnabled((prev) => !prev)}
        firebaseActive={firebaseActive}
      />

      <main className="flex-1 overflow-x-clip">
        {/* UNIFIED HERO + PINNED SCROLL-DRIVEN BOTTLE DISSECTION */}
        <UnifiedBottleShowcase
          telemetry={effectiveTelemetry}
          metrics={purityMetrics}
          deviceState={deviceState}
          isSimulating={isSimulating}
          onStartSimulation={startDemoSimulation}
        />

        {/* HOW IT WORKS */}
        <SystemArchitectureSection />

        {/* LIVE MONITORING CONSOLE */}
        <LiveMonitoringSection
          telemetry={effectiveTelemetry}
          metrics={purityMetrics}
          deviceState={deviceState}
          history={history}
          isSimulating={isSimulating}
          onToggleSimulating={() => setIsSimulating((prev) => !prev)}
          simulationProfile={simulationProfile}
          onSelectProfile={(profile) => {
            setSimulationProfile(profile);
            const immediate = generateSimulatedTelemetry(profile);
            handleNewTelemetry(immediate);
            playAlertChime(calculateWaterPurity(immediate.tds).category);
          }}
          isSimulationPaused={isSimulationPaused}
          onTogglePause={() => setIsSimulationPaused((prev) => !prev)}
          onGeneratePulse={() => {
            const ping = generateSimulatedTelemetry(simulationProfile);
            handleNewTelemetry(ping);
          }}
          onManualOverride={(tds, ec) => {
            handleNewTelemetry({
              deviceName: 'PureCheck-ManualOverride',
              tds,
              voltage: Number((tds * 0.005).toFixed(2)),
              ec,
              rssi: -50,
              ip: '192.168.1.100',
              lastSeen: Date.now(),
            });
          }}
          firebaseActive={firebaseActive}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {/* THE ENGINEERING */}
        <EngineeringSection onOpenFirmware={() => setIsFirmwareOpen(true)} />

        {/* FINAL BRAND STATEMENT */}
        <BrandStatementSection onOpenSettings={() => setIsSettingsOpen(true)} />
      </main>

      <ForgeFooter
        onOpenFirmware={() => setIsFirmwareOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <FirebaseConfigModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onConfigUpdated={() => {
          setFirebaseActive(isFirebaseConfigured());
          setIsSimulating(!isFirebaseConfigured());
        }}
      />

      <FirmwareModal
        isOpen={isFirmwareOpen}
        onClose={() => setIsFirmwareOpen(false)}
      />
    </div>
  );
}
