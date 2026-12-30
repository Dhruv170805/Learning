import { lookupLocalWord } from '@/lib/dictionary';
import type { Gender, Language } from '@/lib/schemas';

export interface LiveWordResult {
  word: string;
  lang: Language;
  meaning: string;
  partOfSpeech: string;
  phonetic?: string;
  gender: Gender;
  clarityNote: string;
  example: string;
  source: 'local' | 'dictionaryapi' | 'wiktionary';
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

export async function lookupWordLive(
  rawWord: string,
  lang: Language
): Promise<LiveWordResult> {
  const clean = rawWord
    .toLowerCase()
    .replace(/^[“"‘'(`]+|[”"’').,?!;:…]+$/g, '')
    .trim();

  const local = lookupLocalWord(clean, lang);
  if (local) {
    return {
      word: clean,
      lang,
      meaning: local.meaning,
      partOfSpeech: local.partOfSpeech,
      gender: local.gender,
      clarityNote: local.clarityNote,
      example: local.example,
      source: 'local',
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    // 1. Free Dictionary API for English
    if (lang === 'en') {
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`,
        { signal: controller.signal }
      );
      if (res.ok) {
        const data = (await res.json()) as Array<{
          phonetic?: string;
          meanings?: Array<{
            partOfSpeech?: string;
            definitions?: Array<{ definition?: string; example?: string }>;
          }>;
        }>;
        const first = data[0];
        const meaningBlock = first?.meanings?.[0];
        const defBlock = meaningBlock?.definitions?.[0];
        if (defBlock?.definition) {
          return {
            word: clean,
            lang,
            meaning: defBlock.definition,
            partOfSpeech: meaningBlock?.partOfSpeech ?? '',
            phonetic: first?.phonetic,
            gender: 'none',
            clarityNote: first?.phonetic ? `IPA: ${first.phonetic}` : '',
            example: defBlock.example ?? '',
            source: 'dictionaryapi',
          };
        }
      }
    }

    // 2. Free Wiktionary REST API (works for EN, FR, DE with zero API key)
    const wikiRes = await fetch(
      `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(clean)}`,
      {
        signal: controller.signal,
        headers: { 'User-Agent': 'CadenceLearningStudio/1.0 (local-personal-app)' },
      }
    );

    if (wikiRes.ok) {
      const wikiData = (await wikiRes.json()) as Record<
        string,
        Array<{
          partOfSpeech?: string;
          definitions?: Array<{ definition?: string }>;
        }>
      >;
      const langEntries = wikiData[lang];
      const firstEntry = langEntries?.[0];
      const rawDef = firstEntry?.definitions?.[0]?.definition;
      if (rawDef) {
        return {
          word: clean,
          lang,
          meaning: stripHtml(rawDef),
          partOfSpeech: firstEntry?.partOfSpeech?.toLowerCase() ?? '',
          gender: 'none',
          clarityNote: '',
          example: '',
          source: 'wiktionary',
        };
      }
    }
  } catch {
    // Graceful fallback below
  } finally {
    clearTimeout(timeout);
  }

  return {
    word: clean,
    lang,
    meaning: '',
    partOfSpeech: '',
    gender: 'none',
    clarityNote: '',
    example: '',
    source: 'local',
  };
}
