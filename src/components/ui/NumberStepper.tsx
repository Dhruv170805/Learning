'use client';

import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface NumberStepperProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
  ariaLabel?: string;
}

export function NumberStepper({
  value,
  min,
  max,
  step = 5,
  suffix = '',
  onChange,
  ariaLabel = 'Adjust value',
}: NumberStepperProps) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex min-h-[40px] w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 backdrop-blur-md"
    >
      <button
        type="button"
        aria-label={`Decrease ${ariaLabel}`}
        disabled={value <= min}
        onClick={() => onChange(clamp(value - step))}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:opacity-35"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="text-sm font-medium tabular-nums text-[var(--text-primary)]">
        {value}
        {suffix}
      </span>
      <button
        type="button"
        aria-label={`Increase ${ariaLabel}`}
        disabled={value >= max}
        onClick={() => onChange(clamp(value + step))}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:opacity-35"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
