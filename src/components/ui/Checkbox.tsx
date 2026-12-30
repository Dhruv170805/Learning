'use client';

import React from 'react';
import { Check } from 'lucide-react';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  className?: string;
}

export function Checkbox({ checked, onChange, label, className = '' }: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`group flex min-h-[32px] items-center gap-2.5 py-1 text-left text-xs text-[var(--text-secondary)] cursor-pointer select-none focus-visible:outline-none ${className}`}
    >
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[var(--accent-primary)]/40 ${
          checked
            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] group-hover:border-[var(--accent-primary)]/60'
        }`}
      >
        {checked && <Check className="h-3 w-3 stroke-[3]" />}
      </span>
      <span className={checked ? 'text-[var(--text-primary)]' : ''}>{label}</span>
    </button>
  );
}
