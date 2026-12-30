import type { Language } from '@/lib/schemas';

export type NewsSourceId =
  | 'bbc'
  | 'guardian'
  | 'toi'
  | 'ht'
  | 'france24'
  | 'rfi'
  | 'lemonde'
  | 'minutes20'
  | 'tagesschau'
  | 'dw'
  | 'spiegel'
  | 'zeit';

export interface NewsArticle {
  title: string;
  summary: string;
  link: string;
  publishedAt: string;
  source: string;
  lang: Language;
}

const NEWS_FEEDS: Record<NewsSourceId, { url: string; source: string; lang: Language }> = {
  bbc: {
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    source: 'BBC World News',
    lang: 'en',
  },
  guardian: {
    url: 'https://www.theguardian.com/world/rss',
    source: 'The Guardian',
    lang: 'en',
  },
  toi: {
    url: 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms',
    source: 'Times of India',
    lang: 'en',
  },
  ht: {
    url: 'https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml',
    source: 'Hindustan Times',
    lang: 'en',
  },
  france24: {
    url: 'https://www.france24.com/fr/rss',
    source: 'France 24',
    lang: 'fr',
  },
  rfi: {
    url: 'https://www.rfi.fr/fr/rss',
    source: 'RFI Français',
    lang: 'fr',
  },
  lemonde: {
    url: 'https://www.lemonde.fr/rss/une.xml',
    source: 'Le Monde',
    lang: 'fr',
  },
  minutes20: {
    url: 'https://www.20minutes.fr/feeds/rss-une.xml',
    source: '20 Minutes',
    lang: 'fr',
  },
  tagesschau: {
    url: 'https://www.tagesschau.de/xml/rss2/',
    source: 'Tagesschau',
    lang: 'de',
  },
  dw: {
    url: 'https://rss.dw.com/xml/rss-de-all',
    source: 'Deutsche Welle',
    lang: 'de',
  },
  spiegel: {
    url: 'https://www.spiegel.de/schlagzeilen/index.rss',
    source: 'Der Spiegel',
    lang: 'de',
  },
  zeit: {
    url: 'https://newsfeed.zeit.de/index',
    source: 'Die Zeit',
    lang: 'de',
  },
};

const DEFAULT_SOURCE_FOR_LANG: Record<Language, NewsSourceId> = {
  en: 'bbc',
  fr: 'france24',
  de: 'tagesschau',
};

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
  return match ? decodeXmlEntities(match[1]) : '';
}

function parseRssItems(xml: string, lang: Language, source: string): NewsArticle[] {
  const items = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  const results: NewsArticle[] = [];

  for (const raw of items.slice(0, 10)) {
    const title = extractTag(raw, 'title');
    const summary = extractTag(raw, 'description');
    const link = extractTag(raw, 'link');
    const pubDate = extractTag(raw, 'pubDate');

    if (title && link && link.startsWith('https://')) {
      results.push({
        title,
        summary: summary.slice(0, 280),
        link,
        publishedAt: pubDate,
        source,
        lang,
      });
    }
  }
  return results;
}

export async function fetchLiveNews(lang: Language, sourceId?: NewsSourceId): Promise<{
  articles: NewsArticle[];
  source: string;
  sourceId: NewsSourceId;
  offline: boolean;
}> {
  const resolvedId =
    sourceId && NEWS_FEEDS[sourceId]?.lang === lang
      ? sourceId
      : DEFAULT_SOURCE_FOR_LANG[lang];
  const feed = NEWS_FEEDS[resolvedId];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: { 'User-Agent': '17CadenceStudio/1.0' },
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      return { articles: [], source: feed.source, sourceId: resolvedId, offline: true };
    }

    const xml = await res.text();
    const articles = parseRssItems(xml, lang, feed.source);
    return { articles, source: feed.source, sourceId: resolvedId, offline: false };
  } catch {
    return { articles: [], source: feed.source, sourceId: resolvedId, offline: true };
  } finally {
    clearTimeout(timeout);
  }
}
