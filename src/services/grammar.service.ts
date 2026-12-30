import type { Language } from '@/lib/schemas';

const LT_LANG_MAP: Record<Language, string> = {
  en: 'en-US',
  fr: 'fr',
  de: 'de-DE',
};

interface LanguageToolMatch {
  message: string;
  shortMessage?: string;
  offset: number;
  length: number;
  replacements: Array<{ value: string }>;
}

export async function checkGrammarWithLanguageTool(lang: Language, text: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const params = new URLSearchParams({
      text,
      language: LT_LANG_MAP[lang],
    });

    const res = await fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        offline: true,
        matches: [],
        message: 'Grammar service unavailable right now. Use the Copy AI Prompt button.',
      };
    }

    const data = (await res.json()) as { matches?: LanguageToolMatch[] };
    const matches = (data.matches ?? []).slice(0, 12).map((m) => ({
      message: m.shortMessage || m.message,
      snippet: text.slice(m.offset, m.offset + m.length),
      suggestions: m.replacements.slice(0, 3).map((r) => r.value),
    }));

    return { offline: false, matches };
  } catch {
    return {
      offline: true,
      matches: [],
      message: 'Could not reach grammar checker. You can still save your entry or copy the AI prompt.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
