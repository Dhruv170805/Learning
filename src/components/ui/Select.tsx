'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { computeSmartPlacement, type SmartPlacement } from './placement';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  compact?: boolean;
}

export function Select({
  value,
  options,
  onChange,
  placeholder = 'Select...',
  ariaLabel,
  className = '',
  compact = false,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<SmartPlacement>({
    vertical: 'bottom',
    horizontal: 'left',
  });
  const rootRef = useRef<HTMLDivElement>(null);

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

  const selected = options.find((opt) => opt.value === value);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            setPlacement(computeSmartPlacement(rootRef.current, 232, 180));
          }
          setOpen((o) => !o);
        }}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-left text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/40 ${
          compact ? 'min-h-[34px] px-2.5 py-1.5 text-xs' : 'min-h-[44px] px-3.5 py-2.5 text-sm'
        }`}
      >
        <span className={`truncate ${selected ? '' : 'text-[var(--text-secondary)]'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute z-50 max-h-56 min-w-full overflow-y-auto overscroll-contain touch-pan-y rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/98 p-1 shadow-[var(--shadow-elevated)] backdrop-blur-2xl ${
            placement.vertical === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          } ${placement.horizontal === 'right' ? 'right-0' : 'left-0'}`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    compact ? 'text-xs' : 'text-sm'
                  } ${
                    active
                      ? 'bg-[var(--accent-primary-soft)] font-medium text-[var(--accent-primary)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
