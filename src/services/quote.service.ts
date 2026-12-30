import { getStateValue, setStateValue } from '@/lib/db';
import { getLocalDateString } from '@/lib/languages';

export interface DailyQuote {
  date: string;
  text: string;
  author: string;
  source: 'api' | 'fallback';
}

const FALLBACK_QUOTES: Array<{ text: string; author: string }> = [
  { text: 'To have another language is to possess a second soul.', author: 'Charlemagne' },
  { text: 'Language is the road map of a culture.', author: 'Rita Mae Brown' },
  { text: 'One language sets you in a corridor for life. Two languages open every door along the way.', author: 'Frank Smith' },
  { text: 'The limits of my language mean the limits of my world.', author: 'Ludwig Wittgenstein' },
  { text: 'Speak clearly, if you speak at all; carve every word before you let it fall.', author: 'Oliver Wendell Holmes' },
  { text: 'Consistency is what transforms average into excellence.', author: 'Unknown' },
  { text: 'A different language is a different vision of life.', author: 'Federico Fellini' },
];

function pickFallbackForDate(dateStr: string): DailyQuote {
  const dayNum = Number(dateStr.replace(/-/g, '')) || 1;
  const pick = FALLBACK_QUOTES[dayNum % FALLBACK_QUOTES.length];
  return { date: dateStr, text: pick.text, author: pick.author, source: 'fallback' };
}

export async function getDailyQuote(): Promise<DailyQuote> {
  const today = getLocalDateString();
  const cached = getStateValue<DailyQuote | null>('daily_quote', null);
  if (cached && cached.date === today && cached.text) {
    return cached;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch('https://zenquotes.io/api/today', {
      signal: controller.signal,
    });
    if (res.ok) {
      const data = (await res.json()) as Array<{ q?: string; a?: string }>;
      const first = data[0];
      if (first?.q && first?.a) {
        const quote: DailyQuote = {
          date: today,
          text: first.q.trim(),
          author: first.a.trim(),
          source: 'api',
        };
        setStateValue('daily_quote', quote);
        return quote;
      }
    }
  } catch {
    // Fallback below
  } finally {
    clearTimeout(timeout);
  }

  const fallback = pickFallbackForDate(today);
  setStateValue('daily_quote', fallback);
  return fallback;
}
