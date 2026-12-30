'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Select } from './Select';
import { computeSmartPlacement, type SmartPlacement } from './placement';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function parseIsoDate(value: string): { year: number; month: number; day: number } | null {
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'Select date',
  ariaLabel = 'Date picker',
  className = '',
}: DatePickerProps) {
  const parsed = parseIsoDate(value);
  const currentYear = new Date().getFullYear();
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<SmartPlacement>({
    vertical: 'bottom',
    horizontal: 'left',
  });
  const [viewYear, setViewYear] = useState(parsed?.year ?? currentYear - 20);
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? 0);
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

  const monthOptions = useMemo(
    () => MONTH_NAMES.map((label, idx) => ({ value: String(idx), label: label.slice(0, 3) })),
    []
  );

  const yearOptions = useMemo(() => {
    const out = [];
    for (let y = currentYear; y >= 1920; y -= 1) {
      out.push({ value: String(y), label: String(y) });
    }
    return out;
  }, [currentYear]);

  const days = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; inMonth: boolean; year: number; month: number }> = [];

    const prevMonthDate = new Date(viewYear, viewMonth, 0);
    const prevDays = prevMonthDate.getDate();
    for (let i = firstWeekday - 1; i >= 0; i -= 1) {
      cells.push({
        day: prevDays - i,
        inMonth: false,
        year: prevMonthDate.getFullYear(),
        month: prevMonthDate.getMonth(),
      });
    }

    for (let d = 1; d <= totalDays; d += 1) {
      cells.push({ day: d, inMonth: true, year: viewYear, month: viewMonth });
    }

    const trailing = 42 - cells.length;
    const nextMonthDate = new Date(viewYear, viewMonth + 1, 1);
    for (let d = 1; d <= trailing; d += 1) {
      cells.push({
        day: d,
        inMonth: false,
        year: nextMonthDate.getFullYear(),
        month: nextMonthDate.getMonth(),
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const handleToggle = () => {
    if (!open) {
      setPlacement(computeSmartPlacement(rootRef.current, 320, 296));
      if (parsed) {
        setViewYear(parsed.year);
        setViewMonth(parsed.month);
      }
    }
    setOpen((o) => !o);
  };

  const stepMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    if (next.getFullYear() > currentYear || next.getFullYear() < 1920) return;
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const displayLabel = parsed
    ? `${String(parsed.day).padStart(2, '0')} ${SHORT_MONTHS[parsed.month]} ${parsed.year}`
    : placeholder;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Calendar className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-secondary)]" />
        <button
          type="button"
          aria-label={ariaLabel}
          aria-expanded={open}
          onClick={handleToggle}
          className={`flex min-h-[44px] w-full items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-9 text-left text-sm transition-colors hover:border-[var(--accent-primary)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/40 ${
            parsed ? 'text-[var(--text-primary)] tabular-nums' : 'text-[var(--text-secondary)]'
          }`}
        >
          {displayLabel}
        </button>
        {parsed && (
          <button
            type="button"
            aria-label="Clear date"
            onClick={() => onChange('')}
            className="absolute right-2.5 rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div
          role="dialog"
          aria-label={ariaLabel}
          className={`absolute z-50 w-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/98 p-4 shadow-[var(--shadow-elevated)] backdrop-blur-2xl space-y-3 ${
            placement.vertical === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          } ${placement.horizontal === 'right' ? 'right-0' : 'left-0'}`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => stepMonth(-1)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex flex-1 items-center gap-1.5">
              <Select
                compact
                ariaLabel="Month"
                value={String(viewMonth)}
                options={monthOptions}
                onChange={(v) => setViewMonth(Number(v))}
                className="flex-1"
              />
              <Select
                compact
                ariaLabel="Year"
                value={String(viewYear)}
                options={yearOptions}
                onChange={(v) => setViewYear(Number(v))}
                className="w-24"
              />
            </div>

            <button
              type="button"
              aria-label="Next month"
              onClick={() => stepMonth(1)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[var(--text-secondary)]">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
            {days.map((cell, idx) => {
              const iso = toIsoDate(cell.year, cell.month, cell.day);
              const isSelected = value === iso;
              return (
                <button
                  key={`${iso}-${idx}`}
                  type="button"
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={`flex h-8 w-full items-center justify-center rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-primary)] font-semibold text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]'
                      : cell.inMonth
                        ? 'text-[var(--text-primary)] hover:bg-[var(--accent-primary-soft)]'
                        : 'text-[var(--text-secondary)]/40 hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
