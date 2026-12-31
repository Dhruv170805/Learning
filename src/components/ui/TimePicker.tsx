'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { computeSmartPlacement, type SmartPlacement } from './placement';

interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));

export function TimePicker({ value, onChange, ariaLabel = 'Select time' }: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<SmartPlacement>({
    vertical: 'bottom',
    horizontal: 'left',
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const [hour = '08', minute = '30'] = value.split(':');

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            setPlacement(computeSmartPlacement(rootRef.current, 210, 200));
          }
          setOpen((o) => !o);
        }}
        className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-sm tabular-nums text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--accent-primary)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/40"
      >
        <span>{value || '08:30'}</span>
        <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={ariaLabel}
          className={`absolute z-50 w-48 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/98 p-2 shadow-[var(--shadow-elevated)] backdrop-blur-2xl space-y-2 ${
            placement.vertical === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          } ${placement.horizontal === 'right' ? 'right-0' : 'left-0'}`}
        >
          <div className="grid grid-cols-2 gap-1.5">
            <div className="max-h-44 overflow-y-auto overscroll-contain touch-pan-y space-y-0.5 pr-0.5">
              {HOURS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => onChange(`${h}:${minute}`)}
                  className={`flex w-full items-center justify-center rounded-lg py-1.5 text-xs tabular-nums transition-colors ${
                    h === hour
                      ? 'bg-[var(--accent-primary)] font-semibold text-[var(--accent-contrast)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
            <div className="max-h-44 overflow-y-auto overscroll-contain touch-pan-y space-y-0.5 pl-0.5 border-l border-[var(--border-subtle)]">
              {MINUTES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    onChange(`${hour}:${m}`);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-center rounded-lg py-1.5 text-xs tabular-nums transition-colors ${
                    m === minute
                      ? 'bg-[var(--accent-primary)] font-semibold text-[var(--accent-contrast)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
