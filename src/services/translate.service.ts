import type { Language } from '@/lib/schemas';

async function translatePair(
  text: string,
  from: Language,
  to: Language,
  signal: AbortSignal
): Promise<string> {
  if (from === to) return text;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    text
  )}&langpair=${from}|${to}`;
  const res = await fetch(url, { signal });
  if (!res.ok) return '';
  const data = (await res.json()) as {
    responseData?: { translatedText?: string };
  };
  return data.responseData?.translatedText?.trim() ?? '';
}

export async function translateTrilingual(text: string, sourceLang: Language) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const [en, fr, de] = await Promise.all([
      translatePair(text, sourceLang, 'en', controller.signal),
      translatePair(text, sourceLang, 'fr', controller.signal),
      translatePair(text, sourceLang, 'de', controller.signal),
    ]);
    return { en, fr, de };
  } finally {
    clearTimeout(timeout);
  }
}
