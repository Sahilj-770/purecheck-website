'use client';

import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { TelemetryPoint } from '@/types/telemetry';

interface LiveTrendChartProps {
  history: TelemetryPoint[];
  currentTds: number;
}

export function LiveTrendChart({ history }: LiveTrendChartProps) {
  const [activeMetric, setActiveMetric] = useState<'tds' | 'ec' | 'purity'>('tds');

  const tdsValues = history.map((h) => h.tds);
  const minTds = tdsValues.length ? Number(Math.min(...tdsValues).toFixed(1)) : 0;
  const maxTds = tdsValues.length ? Number(Math.max(...tdsValues).toFixed(1)) : 0;
  const avgTds = tdsValues.length
    ? Number((tdsValues.reduce((a, b) => a + b, 0) / tdsValues.length).toFixed(1))
    : 0;

  const metricConfigs = {
    tds: {
      label: 'TDS (ppm)',
      color: '#FFFFFF',
      unit: 'ppm',
      dataKey: 'tds',
    },
    ec: {
      label: 'Conductivity',
      color: '#D4D4D8',
      unit: 'µS/cm',
      dataKey: 'ec',
    },
    purity: {
      label: 'Purity Index',
      color: '#F4F4F5',
      unit: '%',
      dataKey: 'purity',
    },
  };

  const currentCfg = metricConfigs[activeMetric];

  return (
    <div className="border border-white/[0.14] bg-[#08080A] p-6 sm:p-7 relative">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 gap-4 border-b border-white/[0.1]">
        <div>
          <span className="text-white text-sm font-mono uppercase font-semibold block">
            Real-Time Buffer Graph
          </span>
          <p className="text-[11px] font-mono text-[#8A8F98] uppercase mt-0.5">
            Rolling Buffer: 30 Telemetry Samples
          </p>
        </div>

        <div className="flex items-center space-x-1 p-1 rounded-full bg-black border border-white/[0.14] text-[11px] font-mono">
          {(['tds', 'ec', 'purity'] as const).map((key) => {
            const labels = { tds: 'TDS PPM', ec: 'EC MICRO', purity: 'INDEX PCT' };
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveMetric(key)}
                className={`px-3.5 py-1.5 rounded-full uppercase font-semibold transition-colors ${
                  activeMetric === key
                    ? 'bg-white text-black'
                    : 'text-[#8A8F98] hover:text-white'
                }`}
              >
                {labels[key]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 py-4 text-xs font-mono border-b border-white/[0.1] tabular-nums">
        <div className="p-3 bg-black border border-white/[0.1]">
          <span className="text-[#8A8F98] block uppercase text-[10px]">Min Buffer</span>
          <span className="text-base font-bold text-white">
            {minTds} <span className="text-xs text-[#8A8F98]">ppm</span>
          </span>
        </div>
        <div className="p-3 bg-black border border-white/[0.1]">
          <span className="text-[#8A8F98] block uppercase text-[10px]">Avg Buffer</span>
          <span className="text-base font-bold text-white">
            {avgTds} <span className="text-xs text-[#8A8F98]">ppm</span>
          </span>
        </div>
        <div className="p-3 bg-black border border-white/[0.1]">
          <span className="text-[#8A8F98] block uppercase text-[10px]">Peak Buffer</span>
          <span className="text-base font-bold text-white">
            {maxTds} <span className="text-xs text-[#8A8F98]">ppm</span>
          </span>
        </div>
      </div>

      <div className="h-64 sm:h-72 w-full pt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="monoMetricFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FFFFFF" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#FFFFFF" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis
              dataKey="time"
              stroke="#8A8F98"
              fontSize={10}
              fontFamily="monospace"
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
            />
            <YAxis
              stroke="#8A8F98"
              fontSize={10}
              fontFamily="monospace"
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
              domain={['auto', 'auto']}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as TelemetryPoint;
                  return (
                    <div className="border border-white/20 bg-black p-3 font-mono">
                      <div className="text-[10px] text-[#8A8F98] mb-1">{data.time}</div>
                      <div className="text-xs font-bold text-white">
                        {currentCfg.label}: {data[currentCfg.dataKey as keyof TelemetryPoint]} {currentCfg.unit}
                      </div>
                      <div className="text-[10px] text-[#8A8F98] mt-1">
                        INDEX: {data.purity}% · VOLTS: {data.voltage}V
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey={currentCfg.dataKey}
              stroke={currentCfg.color}
              strokeWidth={1.75}
              fillOpacity={1}
              fill="url(#monoMetricFill)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between text-[10px] font-mono text-[#8A8F98] pt-3 border-t border-white/[0.1] uppercase">
        <span>Sampling Cadence: 3s / 1Hz Stream</span>
        <span className="flex items-center space-x-1.5 text-white">
          <span className="size-1.5 rounded-full bg-white" />
          <span>Live Oscilloscope</span>
        </span>
      </div>
    </div>
  );
}
