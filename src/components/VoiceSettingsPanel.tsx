'use client';

import React from 'react';
import { Volume2 } from 'lucide-react';
import { LANGUAGES } from '@/lib/languages';
import {
  getVoicesForLanguage,
  speakText,
  type VoicePrefsMap,
} from '@/lib/speech';
import type { Language } from '@/lib/schemas';

interface VoiceSettingsPanelProps {
  mounted: boolean;
  voicesTick: number;
  voicePrefs: VoicePrefsMap;
  greetings: Record<Language, string>;
  title: string;
  subtitle: string;
  onUpdatePref: (
    code: Language,
    patch: Partial<{ voiceURI: string; rate: number; pitch: number }>
  ) => void;
}

export function VoiceSettingsPanel({
  mounted,
  voicesTick,
  voicePrefs,
  greetings,
  title,
  subtitle,
  onUpdatePref,
}: VoiceSettingsPanelProps) {
  return (
    <details
      data-voices-tick={voicesTick}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl self-start"
    >
      <summary className="cursor-pointer list-none flex items-center justify-between text-sm font-semibold">
        <span>{title}</span>
        <span className="text-xs font-normal text-[var(--text-secondary)]">
          {subtitle}
        </span>
      </summary>

      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        {(['en', 'fr', 'de'] as Language[]).map((code) => {
          const voices = mounted ? getVoicesForLanguage(code) : [];
          const pref = voicePrefs[code];
          return (
            <div key={code} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold ${LANGUAGES[code].accentText}`}>
                  {LANGUAGES[code].name}
                </span>
                <button
                  type="button"
                  onClick={() => speakText(greetings[code], code)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-xs font-medium"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>Test</span>
                </button>
              </div>

              <select
                aria-label={`${LANGUAGES[code].name} voice`}
                value={pref.voiceURI}
                onChange={(e) => onUpdatePref(code, { voiceURI: e.target.value })}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="">Auto (Sweet Female)</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name}
                  </option>
                ))}
              </select>

              <label className="block text-[11px] text-[var(--text-secondary)]">
                <span className="flex justify-between">
                  <span>Speed</span>
                  <output className="tabular-nums">{pref.rate.toFixed(2)}x</output>
                </span>
                <input
                  type="range"
                  min={0.7}
                  max={1.2}
                  step={0.05}
                  value={pref.rate}
                  onChange={(e) => onUpdatePref(code, { rate: Number(e.target.value) })}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </label>

              <label className="block text-[11px] text-[var(--text-secondary)]">
                <span className="flex justify-between">
                  <span>Pitch</span>
                  <output className="tabular-nums">{pref.pitch.toFixed(2)}</output>
                </span>
                <input
                  type="range"
                  min={0.85}
                  max={1.25}
                  step={0.02}
                  value={pref.pitch}
                  onChange={(e) => onUpdatePref(code, { pitch: Number(e.target.value) })}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </label>
            </div>
          );
        })}
      </div>
    </details>
  );
}
