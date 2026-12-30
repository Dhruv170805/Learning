import type { Language } from '@/lib/schemas';

export type VideoChannelId =
  | 'bbc_english'
  | 'ted_ed'
  | 'lucy'
  | 'easy_french'
  | 'alexa'
  | 'inner_french'
  | 'easy_german'
  | 'dw_german'
  | 'anja';

export interface VideoLesson {
  videoId: string;
  title: string;
  publishedAt: string;
  thumbnail: string;
  channelName: string;
  lang: Language;
}

export interface VideoChannelMeta {
  id: VideoChannelId;
  name: string;
  channelId: string;
  lang: Language;
}

export const VIDEO_CHANNELS: Record<VideoChannelId, VideoChannelMeta> = {
  bbc_english: {
    id: 'bbc_english',
    name: 'BBC Learning English',
    channelId: 'UCHaHD477h-FeBbVh9Sh7syA',
    lang: 'en',
  },
  ted_ed: {
    id: 'ted_ed',
    name: 'TED-Ed',
    channelId: 'UCsooa4yRKGN_zEE8iknghZA',
    lang: 'en',
  },
  lucy: {
    id: 'lucy',
    name: 'English with Lucy',
    channelId: 'UCz4tgANd4yy8Oe0iXCdSWfA',
    lang: 'en',
  },
  easy_french: {
    id: 'easy_french',
    name: 'Easy French',
    channelId: 'UCoUWq2QawqdC3-nRXKk-JUw',
    lang: 'fr',
  },
  alexa: {
    id: 'alexa',
    name: 'Learn French with Alexa',
    channelId: 'UCK6TzBHhEUCKa6dgjlsVHEw',
    lang: 'fr',
  },
  inner_french: {
    id: 'inner_french',
    name: 'innerFrench',
    channelId: 'UCI4xp8qHD1MDErkqxb1dPbA',
    lang: 'fr',
  },
  easy_german: {
    id: 'easy_german',
    name: 'Easy German',
    channelId: 'UCbxb2fqe9oNgglAoYqsYOtQ',
    lang: 'de',
  },
  dw_german: {
    id: 'dw_german',
    name: 'DW Learn German',
    channelId: 'UCxUWIEL-USsiPak0Qy6_vVg',
    lang: 'de',
  },
  anja: {
    id: 'anja',
    name: 'Learn German with Anja',
    channelId: 'UCZwegPHTG4gvnR0WLzaq5OQ',
    lang: 'de',
  },
};

const DEFAULT_CHANNEL_FOR_LANG: Record<Language, VideoChannelId> = {
  en: 'bbc_english',
  fr: 'easy_french',
  de: 'easy_german',
};

function decodeXml(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .trim();
}

function parseAtomEntries(xml: string, lang: Language, channelName: string): VideoLesson[] {
  const entries = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) ?? [];
  const videos: VideoLesson[] = [];

  for (const raw of entries.slice(0, 9)) {
    const idMatch = raw.match(/<yt:videoId>([A-Za-z0-9_-]{6,20})<\/yt:videoId>/);
    const titleMatch = raw.match(/<title>([\s\S]*?)<\/title>/i);
    const pubMatch = raw.match(/<published>([^<]+)<\/published>/i);

    const videoId = idMatch?.[1];
    const title = titleMatch ? decodeXml(titleMatch[1]) : '';
    const publishedAt = pubMatch?.[1] ?? '';

    if (videoId && title) {
      videos.push({
        videoId,
        title,
        publishedAt,
        thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        channelName,
        lang,
      });
    }
  }
  return videos;
}

export async function fetchYouTubeLessons(
  lang: Language,
  channelId?: VideoChannelId
): Promise<{
  videos: VideoLesson[];
  channel: VideoChannelId;
  channelName: string;
  offline: boolean;
}> {
  const resolved =
    channelId && VIDEO_CHANNELS[channelId]?.lang === lang
      ? channelId
      : DEFAULT_CHANNEL_FOR_LANG[lang];
  const meta = VIDEO_CHANNELS[resolved];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${meta.channelId}`,
      {
        signal: controller.signal,
        headers: { 'User-Agent': '17CadenceStudio/1.0' },
        next: { revalidate: 1800 },
      }
    );

    if (!res.ok) {
      return { videos: [], channel: resolved, channelName: meta.name, offline: true };
    }

    const xml = await res.text();
    const videos = parseAtomEntries(xml, lang, meta.name);
    return { videos, channel: resolved, channelName: meta.name, offline: false };
  } catch {
    return { videos: [], channel: resolved, channelName: meta.name, offline: true };
  } finally {
    clearTimeout(timeout);
  }
}
