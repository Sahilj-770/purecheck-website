'use client';

import React from 'react';

interface CornerCrosshairsProps {
  tone?: 'dark' | 'light';
  size?: number;
  insetClass?: string;
}

function PlusSvg({ size, className }: { size: number; className: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 0V16M0 8H16" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function CornerCrosshairs({
  tone = 'dark',
  size = 13,
  insetClass = 'inset-4 sm:inset-7',
}: CornerCrosshairsProps) {
  const color = tone === 'dark' ? 'text-white/40' : 'text-black/35';

  return (
    <div className={`pointer-events-none absolute ${insetClass}`} aria-hidden="true">
      <PlusSvg size={size} className={`absolute top-0 left-0 ${color}`} />
      <PlusSvg size={size} className={`absolute top-0 right-0 ${color}`} />
      <PlusSvg size={size} className={`absolute bottom-0 left-0 ${color}`} />
      <PlusSvg size={size} className={`absolute bottom-0 right-0 ${color}`} />
    </div>
  );
}

interface CrosshairButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'invert-dark' | 'invert-light' | 'outline-dark' | 'outline-light';
  children: React.ReactNode;
}

export function CrosshairButton({
  variant = 'invert-dark',
  className = '',
  children,
  ...props
}: CrosshairButtonProps) {
  const isLightCanvas = variant === 'invert-light' || variant === 'outline-light';
  const plusTone = isLightCanvas ? 'text-black/45' : 'text-white/45';

  const variantClasses = {
    'invert-dark': 'bg-white text-black hover:bg-white/90 border border-white',
    'invert-light': 'bg-[#0A0A0B] text-white hover:bg-black/85 border border-[#0A0A0B]',
    'outline-dark': 'bg-black text-white border border-white/25 hover:border-white/70',
    'outline-light': 'bg-transparent text-[#0A0A0B] border border-black/25 hover:border-black/70',
  }[variant];

  return (
    <div className="relative inline-flex p-2 group">
      <PlusSvg size={7} className={`pointer-events-none absolute top-0 left-0 ${plusTone} transition-transform duration-300 group-hover:scale-110`} />
      <PlusSvg size={7} className={`pointer-events-none absolute top-0 right-0 ${plusTone} transition-transform duration-300 group-hover:scale-110`} />
      <PlusSvg size={7} className={`pointer-events-none absolute bottom-0 left-0 ${plusTone} transition-transform duration-300 group-hover:scale-110`} />
      <PlusSvg size={7} className={`pointer-events-none absolute bottom-0 right-0 ${plusTone} transition-transform duration-300 group-hover:scale-110`} />

      <button
        {...props}
        className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.98] ${variantClasses} ${className}`}
      >
        {children}
      </button>
    </div>
  );
}
