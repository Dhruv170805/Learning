'use client';

import React, { useEffect, useState } from 'react';
import { CalendarCheck2, ChevronDown, CheckCircle2 } from 'lucide-react';
import { getLocalDateString } from '@/lib/languages';
import type { Language } from '@/lib/schemas';

interface PlanBlock {
  lang: Language;
  name: string;
  targetMinutes: number;
  completedMinutes: number;
  nextSkill: string;
  scheduledTime: string;
}

export interface SmartPlan {
  config: {
    cadence: 'daily' | 'weekly';
    totalDailyMinutes: number;
    window: 'morning' | 'balanced' | 'evening';
    daysPerWeek: number;
  };
  perLangMinutes: number;
  todayCompletedMinutes: number;
  todayTargetMinutes: number;
  todayPct: number;
  blocks: PlanBlock[];
  difficulty?: {
    level: 'Foundation' | 'Builder' | 'Momentum' | 'Fluency';
    cefr: string;
    activeDays: number;
    guidance: string;
    nextTierInDays: number | null;
  };
  tip: string;
}

const TIME_OPTIONS = [15, 30, 45, 60];

export function SmartPlanCard({
  onPlanUpdated,
  defaultOpen = false,
  compact = false,
  initialPlan = null,
  skipInitialFetch = false,
}: {
  onPlanUpdated?: (perLangMinutes: number) => void;
  defaultOpen?: boolean;
  compact?: boolean;
  initialPlan?: SmartPlan | null;
  skipInitialFetch?: boolean;
}) {
  const [plan, setPlan] = useState<SmartPlan | null>(initialPlan);
  const [cadence, setCadence] = useState<'daily' | 'weekly'>(initialPlan?.config.cadence ?? 'daily');
  const [totalMinutes, setTotalMinutes] = useState(initialPlan?.config.totalDailyMinutes ?? 30);
  const [windowPref, setWindowPref] = useState<'morning' | 'balanced' | 'evening'>(
    initialPlan?.config.window ?? 'balanced'
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!initialPlan) return;
    const t = setTimeout(() => {
      setPlan(initialPlan);
      setCadence(initialPlan.config.cadence);
      setTotalMinutes(initialPlan.config.totalDailyMinutes);
      setWindowPref(initialPlan.config.window);
    }, 0);
    return () => clearTimeout(t);
  }, [initialPlan]);

  useEffect(() => {
    if (skipInitialFetch) return;
    const date = getLocalDateString();
    fetch(`/api/plan?date=${encodeURIComponent(date)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.plan) return;
        const p = data.plan as SmartPlan;
        setPlan(p);
        setCadence(p.config.cadence);
        setTotalMinutes(p.config.totalDailyMinutes);
        setWindowPref(p.config.window);
      })
      .catch(() => {});
  }, [skipInitialFetch]);

  const handleSave = async () => {
    setSaving(true);
    setNotice('');
    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cadence,
          totalDailyMinutes: totalMinutes,
          window: windowPref,
          date: getLocalDateString(),
        }),
      });
      if (!res.ok) {
        setNotice('Could not save plan.');
        return;
      }
      const data = await res.json();
      const updated = data.plan as SmartPlan;
      setPlan(updated);
      onPlanUpdated?.(updated.perLangMinutes);
      setNotice('Smart plan saved & reminders synced.');
      setTimeout(() => setNotice(''), 3500);
    } catch {
      setNotice('Network error while saving plan.');
    } finally {
      setSaving(false);
    }
  };

  if (!plan) {
    return (
      <div
        aria-hidden="true"
        className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] ${
          defaultOpen ? 'h-72' : 'h-[88px]'
        } animate-pulse`}
      />
    );
  }

  return (
    <details
      open={defaultOpen}
      className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl"
    >
      <summary className="flex cursor-pointer list-none flex-nowrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-primary)]">
            <CalendarCheck2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Smart Study Plan • {plan.config.cadence === 'daily' ? 'Daily (7d/wk)' : 'Weekly (5d/wk)'} • {plan.todayTargetMinutes} min/day
            </span>
          </div>
          <p className="text-sm text-[var(--text-primary)]">{plan.tip}</p>
        </div>

        <span className="flex shrink-0 flex-col items-end justify-center gap-0.5 text-xs font-medium text-[var(--text-secondary)] sm:flex-row sm:items-center sm:gap-1.5">
          <span className="tabular-nums">{plan.todayPct}%</span>
          <ChevronDown
            aria-hidden="true"
            className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180"
          />
        </span>
      </summary>

      <div className="mt-6 space-y-5 border-t border-[var(--border-subtle)] pt-5">
        {plan.difficulty && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent-primary)]/25 bg-[var(--accent-primary-soft)] px-3.5 py-2.5 text-xs">
            <span className="font-medium text-[var(--accent-primary)]">
              Level: {plan.difficulty.level} ({plan.difficulty.cefr}) • {plan.difficulty.activeDays} active day{plan.difficulty.activeDays === 1 ? '' : 's'}
            </span>
            <span className="text-[var(--text-secondary)]">
              {plan.difficulty.nextTierInDays
                ? `Next difficulty in ${plan.difficulty.nextTierInDays} day${plan.difficulty.nextTierInDays === 1 ? '' : 's'}`
                : plan.difficulty.guidance}
            </span>
          </div>
        )}

        <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'sm:grid-cols-3'}`}>
          {plan.blocks.map((b) => (
            <div key={b.lang} className="rounded-xl bg-[var(--bg-elevated)] p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-3 text-xs font-semibold">
                <span className="truncate">{b.name}</span>
                <span className="shrink-0 tabular-nums text-[var(--text-secondary)]">{b.scheduledTime}</span>
              </div>
              <div className="text-xs text-[var(--text-secondary)] tabular-nums">
                {b.completedMinutes} / {b.targetMinutes} min • Next: {b.nextSkill}
              </div>
            </div>
          ))}
        </div>

        <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'sm:grid-cols-3'}`}>
          <div className="flex flex-col gap-2 text-xs text-[var(--text-secondary)]">
            <span>Schedule Cadence</span>
            <div className="grid grid-cols-2 gap-1.5">
              {(['daily', 'weekly'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCadence(opt)}
                  className={`min-h-[38px] whitespace-nowrap rounded-xl border px-2 text-xs font-medium transition-colors ${
                    cadence === opt
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {opt === 'daily' ? 'Daily' : 'Weekly (5d)'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 text-xs text-[var(--text-secondary)]">
            <span>Total Daily Time</span>
            <div className="grid grid-cols-4 gap-1.5">
              {TIME_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTotalMinutes(m)}
                  className={`min-h-[38px] whitespace-nowrap rounded-xl border px-1 text-xs font-medium tabular-nums transition-colors ${
                    totalMinutes === m
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 text-xs text-[var(--text-secondary)]">
            <span>Preferred Window</span>
            <div className="grid grid-cols-3 gap-1.5">
              {(['morning', 'balanced', 'evening'] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWindowPref(w)}
                  className={`min-h-[38px] whitespace-nowrap rounded-xl border px-2 text-xs font-medium capitalize transition-colors ${
                    windowPref === w
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          {notice ? (
            <span className="inline-flex min-w-0 flex-1 items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </span>
          ) : (
            <span className="min-w-0 flex-1 text-xs text-[var(--text-secondary)]">
              Saving updates your per-language targets &amp; server reminders automatically.
            </span>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="min-h-[40px] shrink-0 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium whitespace-nowrap text-[var(--accent-contrast)] shadow-[var(--shadow-cta)] disabled:opacity-60"
          >
            {saving ? 'Updating...' : 'Build Smart Plan'}
          </button>
        </div>
      </div>
    </details>
  );
}
