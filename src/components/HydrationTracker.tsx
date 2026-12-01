'use client';

import React, { useState } from 'react';
import { Plus, CheckCircle2 } from 'lucide-react';

interface HydrationTrackerProps {
  currentPurity: number;
}

export function HydrationTracker({}: HydrationTrackerProps) {
  const [consumedMl, setConsumedMl] = useState<number>(1450);
  const targetMl = 2500;
  const bottleCapacity = 750;
  const percentComplete = Math.min(100, Math.round((consumedMl / targetMl) * 100));

  const addIntake = (amount: number) => {
    setConsumedMl((prev) => Math.min(4000, prev + amount));
  };

  const resetIntake = () => {
    setConsumedMl(0);
  };

  const filterRemainingPercent = 86;

  return (
    <div className="border border-white/[0.12] bg-[#08080A] p-6 sm:p-7 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.1]">
          <div>
            <span className="text-white text-sm font-mono uppercase font-semibold block">
              Daily Hydration
            </span>
            <p className="text-[11px] font-mono text-[#8A8F98] uppercase mt-0.5">
              Vessel Capacity: 750 ml
            </p>
          </div>

          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-white text-black tabular-nums">
            {percentComplete}%
          </span>
        </div>

        <div className="py-6">
          <div className="flex items-baseline justify-between mb-3 tabular-nums">
            <div className="flex items-baseline space-x-1.5 font-mono">
              <span className="font-display text-4xl sm:text-5xl font-bold text-white leading-none">
                {consumedMl}
              </span>
              <span className="text-xs text-[#8A8F98] uppercase">/ {targetMl} ml</span>
            </div>
            <span className="text-[11px] font-mono text-white flex items-center space-x-1 uppercase">
              <CheckCircle2 className="size-3.5" strokeWidth={1.5} />
              <span>Optimal</span>
            </span>
          </div>

          <div className="h-2 w-full bg-white/[0.08] rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => addIntake(250)}
            className="flex items-center justify-center space-x-1 py-2 px-3 rounded-full border border-white/[0.16] bg-black text-white hover:border-white/50 transition-colors uppercase"
          >
            <Plus className="size-3" strokeWidth={1.5} />
            <span>+250ml</span>
          </button>
          <button
            type="button"
            onClick={() => addIntake(bottleCapacity)}
            className="flex items-center justify-center py-2 px-3 rounded-full bg-white text-black font-semibold hover:bg-white/90 transition-colors uppercase"
          >
            +1 Vessel
          </button>
          <button
            type="button"
            onClick={resetIntake}
            className="py-2 px-3 rounded-full border border-white/[0.12] bg-black text-[#8A8F98] hover:text-white transition-colors uppercase"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-white/[0.1] tabular-nums">
        <div className="flex items-center justify-between text-[11px] font-mono mb-2 uppercase">
          <span className="text-[#8A8F98]">Cartridge Lifespan</span>
          <span className="text-white font-semibold">{filterRemainingPercent}% Remaining</span>
        </div>
        <div className="h-1.5 w-full bg-white/[0.08] rounded-full overflow-hidden">
          <div className="h-full bg-white rounded-full" style={{ width: `${filterRemainingPercent}%` }} />
        </div>
        <p className="text-[10px] font-mono text-[#8A8F98] mt-2 uppercase">
          Approx. 129 liters of filtration capacity remaining.
        </p>
      </div>
    </div>
  );
}
