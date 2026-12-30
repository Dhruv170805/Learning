'use client';

import React from 'react';
import { ChevronDown, Volume2 } from 'lucide-react';
import { LANGUAGES } from '@/lib/languages';
import {
  getVoicesForLanguage,
  speakText,
  type VoicePrefsMap,
} from '@/lib/speech';
import type { Language } from '@/lib/schemas';
import { Select } from '@/components/ui/Select';
import { Slider } from '@/components/ui/Slider';

interface VoiceSettingsPanelProps {
  mounted: boolean;
  voicesTick: number;
  voicePrefs: VoicePrefsMap;
  languages?: Language[];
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
  languages = ['en', 'fr', 'de'],
  greetings,
  title,
  subtitle,
  onUpdatePref,
}: VoiceSettingsPanelProps) {
  return (
    <details
      data-voices-tick={voicesTick}
      className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl self-start"
    >
      <summary className="cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-semibold">
        <span>{title}</span>
        <span className="flex items-center gap-2 text-xs font-normal text-[var(--text-secondary)]">
          <span>{subtitle}</span>
          <ChevronDown
            aria-hidden="true"
            className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180"
          />
        </span>
      </summary>

      <div className="mt-6 grid gap-6 sm:grid-cols-3">
        {languages.map((code) => {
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

              <Select
                compact
                ariaLabel={`${LANGUAGES[code].name} voice`}
                value={pref.voiceURI}
                onChange={(val) => onUpdatePref(code, { voiceURI: val })}
                options={[
                  { value: '', label: 'Auto (Sweet Female)' },
                  ...voices.map((v) => ({ value: v.voiceURI, label: v.name })),
                ]}
              />

              <div className="flex flex-col gap-1.5 text-[11px] text-[var(--text-secondary)]">
                <span className="flex justify-between">
                  <span>Speed</span>
                  <output className="tabular-nums">{pref.rate.toFixed(2)}x</output>
                </span>
                <Slider
                  ariaLabel={`${LANGUAGES[code].name} speech speed`}
                  min={0.7}
                  max={1.2}
                  step={0.05}
                  value={pref.rate}
                  onChange={(val) => onUpdatePref(code, { rate: val })}
                />
              </div>

              <div className="flex flex-col gap-1.5 text-[11px] text-[var(--text-secondary)]">
                <span className="flex justify-between">
                  <span>Pitch</span>
                  <output className="tabular-nums">{pref.pitch.toFixed(2)}</output>
                </span>
                <Slider
                  ariaLabel={`${LANGUAGES[code].name} speech pitch`}
                  min={0.85}
                  max={1.25}
                  step={0.02}
                  value={pref.pitch}
                  onChange={(val) => onUpdatePref(code, { pitch: val })}
                />
              </div>
            </div>
          );
        })}
      </div>
    </details>
  );
}
