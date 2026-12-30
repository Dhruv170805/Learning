import type { Language } from './schemas';

export interface LanguageMeta {
  code: Language;
  name: string;
  nativeName: string;
  speechLocale: string;
  blockLabel: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  barClass: string;
  topStripeClass: string;
  clarityFocus: string;
}

export const LANGUAGES: Record<Language, LanguageMeta> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    speechLocale: 'en-US',
    blockLabel: 'Morning Block',
    accentBg: 'bg-blue-500/12',
    accentText: 'text-[var(--lang-en)]',
    accentBorder: 'border-blue-500/30',
    barClass: 'bg-[var(--lang-en)]',
    topStripeClass: 'from-blue-600 to-sky-500',
    clarityFocus: 'Crisp final consonants (-t, -d, -s), steady pacing, clear th/v/w.',
  },
  fr: {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    speechLocale: 'fr-FR',
    blockLabel: 'Midday Block',
    accentBg: 'bg-emerald-500/12',
    accentText: 'text-[var(--lang-fr)]',
    accentBorder: 'border-emerald-500/30',
    barClass: 'bg-[var(--lang-fr)]',
    topStripeClass: 'from-emerald-600 to-teal-500',
    clarityFocus: 'Even syllable rhythm, clean nasal vowels (an/in/on), u vs ou.',
  },
  de: {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    speechLocale: 'de-DE',
    blockLabel: 'Evening Block',
    accentBg: 'bg-amber-500/12',
    accentText: 'text-[var(--lang-de)]',
    accentBorder: 'border-amber-500/30',
    barClass: 'bg-[var(--lang-de)]',
    topStripeClass: 'from-amber-500 to-orange-500',
    clarityFocus: 'Rounded umlauts (ä/ö/ü), crisp word boundaries, verb in position 2.',
  },
};

export function getSuggestedLanguageForHour(hour: number): Language {
  if (hour >= 5 && hour < 12) return 'en';
  if (hour >= 12 && hour < 17) return 'fr';
  return 'de';
}

export function getLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
