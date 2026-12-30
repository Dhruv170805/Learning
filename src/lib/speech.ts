'use client';

import type { Language } from './schemas';
import { LANGUAGES } from './languages';

export interface VoicePreference {
  voiceURI: string;
  rate: number;
  pitch: number;
}

export type VoicePrefsMap = Record<Language, VoicePreference>;

const DEFAULT_PREFS: VoicePrefsMap = {
  en: { voiceURI: '', rate: 0.95, pitch: 1.08 },
  fr: { voiceURI: '', rate: 0.95, pitch: 1.08 },
  de: { voiceURI: '', rate: 0.95, pitch: 1.08 },
};

const STORAGE_KEY = 'cadence-voice-prefs';

const FEMALE_VOICE_PREFERENCES: Record<Language, string[]> = {
  en: [
    'samantha',
    'ava',
    'allison',
    'karen',
    'serena',
    'jenny',
    'aria',
    'emma',
    'victoria',
    'google us english',
    'google uk english female',
    'female',
  ],
  fr: [
    'amélie',
    'amelie',
    'audrey',
    'aurélie',
    'aurelie',
    'denise',
    'vivienne',
    'julie',
    'céline',
    'celine',
    'google français',
    'female',
  ],
  de: [
    'anna',
    'petra',
    'helena',
    'katja',
    'amala',
    'vicki',
    'marlene',
    'google deutsch',
    'female',
  ],
};

let cachedVoices: SpeechSynthesisVoice[] = [];

export function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices();
  };
}

export function getVoicesForLanguage(lang: Language): SpeechSynthesisVoice[] {
  const voices = loadVoices();
  const prefix = LANGUAGES[lang].speechLocale.slice(0, 2).toLowerCase();
  return voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
}

export function getVoicePrefs(): VoicePrefsMap {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<VoicePrefsMap>;
    return {
      en: { ...DEFAULT_PREFS.en, ...parsed.en },
      fr: { ...DEFAULT_PREFS.fr, ...parsed.fr },
      de: { ...DEFAULT_PREFS.de, ...parsed.de },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveVoicePrefs(prefs: VoicePrefsMap): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}

export function pickSweetFemaleVoice(lang: Language): SpeechSynthesisVoice | undefined {
  const voices = loadVoices();
  if (voices.length === 0) return undefined;

  const prefs = getVoicePrefs()[lang];
  if (prefs.voiceURI) {
    const chosen = voices.find((v) => v.voiceURI === prefs.voiceURI);
    if (chosen) return chosen;
  }

  const locale = LANGUAGES[lang].speechLocale.toLowerCase();
  const matching = getVoicesForLanguage(lang);
  const pool = matching.length > 0 ? matching : voices;

  const femaleNames = FEMALE_VOICE_PREFERENCES[lang];
  for (const name of femaleNames) {
    const found = pool.find((v) => v.name.toLowerCase().includes(name));
    if (found) return found;
  }

  return pool.find((v) => v.lang.toLowerCase() === locale) || pool[0];
}

export function speakText(text: string, lang: Language, rateOverride?: number): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (!text.trim()) return;

  const pref = getVoicePrefs()[lang];
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = LANGUAGES[lang].speechLocale;
  utterance.rate = rateOverride ?? pref.rate;
  utterance.pitch = pref.pitch;
  utterance.volume = 1;

  const voice = pickSweetFemaleVoice(lang);
  if (voice) {
    utterance.voice = voice;
  }

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
}
