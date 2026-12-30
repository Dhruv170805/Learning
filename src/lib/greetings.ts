import type { Language } from './schemas';

export const VOICE_GREETINGS: Record<Language, string> = {
  en: 'Good morning. Take a calm breath and speak clearly today.',
  fr: 'Bonjour. Prenez votre temps et parlez avec clarté.',
  de: 'Guten Abend. Sprechen Sie ruhig, klar und ohne Eile.',
};

export const FALLBACK_QUOTES: Array<{ text: string; author: string }> = [
  { text: 'Clarity is kindness. Say the simple true thing first.', author: '17Cadence' },
  { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Will Durant' },
  { text: 'To have another language is to possess a second soul.', author: 'Charlemagne' },
  { text: 'Small daily improvements over time lead to lasting fluency.', author: '17Cadence' },
  { text: 'Think in the language you speak, and words begin to find you.', author: '17Cadence' },
];

export const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

type DayPart = 'lateNight' | 'earlyMorning' | 'morning' | 'afternoon' | 'evening' | 'night';

const GREETING_POOL: Record<Language, Record<DayPart, string[]>> = {
  en: {
    lateNight: ['Late night session', 'Quiet midnight practice', 'Burning the midnight oil', 'Still going strong'],
    earlyMorning: ['Early morning', 'Fresh start', 'Quiet morning focus', 'Bright and early'],
    morning: ['Good morning', 'Ready to speak clearly', 'Crisp morning session', 'Morning momentum'],
    afternoon: ['Good afternoon', 'Midday reset', 'Steady afternoon flow', 'Keep the rhythm'],
    evening: ['Good evening', 'Golden hour practice', 'Evening wind-down', 'Unwind and practice'],
    night: ['Calm night session', 'Easy evening review', 'One last practice', 'Quiet night focus'],
  },
  fr: {
    lateNight: ['Session nocturne', 'Calme de minuit', 'Travail de nuit', 'Toujours motivé'],
    earlyMorning: ['Bon début de matinée', 'Nouveau départ', 'Matinée sereine', 'Tôt et concentré'],
    morning: ['Bonjour', 'Belle matinée', 'Matinée productive', 'Prêt à pratiquer'],
    afternoon: ['Bon après-midi', 'Pause de midi', 'Bel élan', 'Gardez le rythme'],
    evening: ['Bonsoir', 'Session du soir', 'Fin de journée calme', 'Moment de pratique'],
    night: ['Douce soirée', 'Dernière révision', 'Soirée tranquille', 'Calme nocturne'],
  },
  de: {
    lateNight: ['Späte Lernsession', 'Ruhige Nachtstunde', 'Noch hellwach', 'Nachteulen-Session'],
    earlyMorning: ['Früher Start', 'Frischer Morgen', 'Ruhiger Auftakt', 'Morgenfokus'],
    morning: ['Guten Morgen', 'Bereit für heute', 'Klarer Morgen', 'Guter Start'],
    afternoon: ['Guten Tag', 'Mittagspause nutzen', 'Bleib im Rhythmus', 'Starker Nachmittag'],
    evening: ['Guten Abend', 'Abend-Session', 'Ruhiger Ausklang', 'Zeit zum Üben'],
    night: ['Gute Nacht-Session', 'Letzte Wiederholung', 'Entspannter Abend', 'Stille Übungszeit'],
  },
};

export function getUserTimezoneHour(): number {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const raw = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      hour12: false,
      timeZone: tz,
    }).format(new Date());
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed % 24 : new Date().getHours();
  } catch {
    return new Date().getHours();
  }
}

function getDaySeed(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86_400_000);
}

export function getDynamicGreeting(hour: number, uiLang: Language, userName: string): string {
  const part: DayPart =
    hour < 5
      ? 'lateNight'
      : hour < 9
        ? 'earlyMorning'
        : hour < 12
          ? 'morning'
          : hour < 17
            ? 'afternoon'
            : hour < 21
              ? 'evening'
              : 'night';
  const list = GREETING_POOL[uiLang][part];
  const phrase = list[getDaySeed() % list.length];
  const first = userName.trim().split(/\s+/)[0];
  return first ? `${phrase}, ${first}` : phrase;
}
