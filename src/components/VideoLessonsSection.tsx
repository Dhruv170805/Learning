'use client';

import React, { useEffect, useState } from 'react';
import { Play, ExternalLink, CheckCircle2, X, Tv } from 'lucide-react';
import { getLocalDateString } from '@/lib/languages';
import type { Language } from '@/lib/schemas';

interface VideoItem {
  videoId: string;
  title: string;
  publishedAt: string;
  thumbnail: string;
  channelName: string;
  lang: Language;
}

const CHANNEL_OPTIONS: Record<Language, Array<{ id: string; label: string }>> = {
  en: [
    { id: 'bbc_english', label: 'BBC Learning English' },
    { id: 'ted_ed', label: 'TED-Ed' },
    { id: 'lucy', label: 'English with Lucy' },
  ],
  fr: [
    { id: 'easy_french', label: 'Easy French' },
    { id: 'alexa', label: 'Learn French with Alexa' },
    { id: 'inner_french', label: 'innerFrench' },
  ],
  de: [
    { id: 'easy_german', label: 'Easy German' },
    { id: 'dw_german', label: 'DW Learn German' },
    { id: 'anja', label: 'Learn German with Anja' },
  ],
};

const VIDEO_CACHE = new Map<string, { videos: VideoItem[]; offline: boolean }>();

export function VideoLessonsSection({
  lang,
  standalone = false,
}: {
  lang: Language;
  standalone?: boolean;
}) {
  const channels = CHANNEL_OPTIONS[lang];
  const [channelId, setChannelId] = useState(channels[0].id);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [watchedNotice, setWatchedNotice] = useState('');

  useEffect(() => {
    const first = CHANNEL_OPTIONS[lang][0].id;
    const t = setTimeout(() => {
      setChannelId(first);
      setActiveVideo(null);
      setWatchedNotice('');
    }, 0);
    return () => clearTimeout(t);
  }, [lang]);

  useEffect(() => {
    const cacheKey = `${lang}:${channelId}`;
    const cached = VIDEO_CACHE.get(cacheKey);
    if (cached) {
      const t = setTimeout(() => {
        setVideos(cached.videos);
        setOffline(cached.offline);
        setLoading(false);
      }, 0);
      return () => clearTimeout(t);
    }

    let cancelled = false;
    const t = setTimeout(() => setLoading(true), 0);
    fetch(`/api/videos?lang=${lang}&channel=${encodeURIComponent(channelId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setOffline(true);
          setVideos([]);
          return;
        }
        const nextVideos = data.videos ?? [];
        const nextOffline = Boolean(data.offline);
        if (!nextOffline && nextVideos.length > 0) {
          VIDEO_CACHE.set(cacheKey, { videos: nextVideos, offline: false });
        }
        setOffline(nextOffline);
        setVideos(nextVideos);
      })
      .catch(() => {
        if (!cancelled) {
          setOffline(true);
          setVideos([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [lang, channelId]);

  const markWatched = async () => {
    const res = await fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: getLocalDateString(),
        lang,
        addSeconds: 300,
        clarityDone: true,
      }),
    }).catch(() => null);
    if (res?.ok) {
      setWatchedNotice('Logged +5 min of listening practice.');
      setTimeout(() => setWatchedNotice(''), 3000);
    }
  };

  return (
    <section className={`space-y-5 ${standalone ? '' : 'border-t border-[var(--border-subtle)] pt-8'}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-primary)]">
            <Tv className="h-3.5 w-3.5" />
            <span>Free Official Channels</span>
          </div>
          <h2 className="mt-1 font-editorial text-3xl font-normal leading-[1.1] tracking-[-0.01em]">
            Watch &amp; Listen
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Live video lessons with captions. Turn on YouTube CC to shadow natural pacing.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {channels.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                setChannelId(ch.id);
                setActiveVideo(null);
              }}
              className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
                channelId === ch.id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {ch.label}
            </button>
          ))}
        </div>
      </div>

      {activeVideo && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-[var(--shadow-surface)] space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-medium text-[var(--accent-primary)]">
                {activeVideo.channelName}
              </div>
              <h3 className="text-base font-semibold leading-snug">{activeVideo.title}</h3>
            </div>
            <button
              type="button"
              aria-label="Close video player"
              onClick={() => setActiveVideo(null)}
              className="shrink-0 rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?rel=0&cc_load_policy=1`}
              title={activeVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href={`https://www.youtube.com/watch?v=${activeVideo.videoId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <span>Open on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <div className="flex items-center gap-3">
              {watchedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {watchedNotice}
                </span>
              )}
              <button
                type="button"
                onClick={markWatched}
                className="min-h-[38px] rounded-xl bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]"
              >
                Mark Watched (+5m)
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            >
              <div className="aspect-video w-full animate-pulse bg-[var(--bg-elevated)]" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--bg-elevated)]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--bg-elevated)]" />
              </div>
            </div>
          ))}
        </div>
      ) : offline || videos.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
          Could not load live videos right now. Try switching channels or check your connection.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => {
            const dateText = v.publishedAt
              ? new Date(v.publishedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : '';
            return (
              <button
                key={v.videoId}
                type="button"
                onClick={() => setActiveVideo(v)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-left shadow-[var(--shadow-surface)] transition-colors hover:border-[var(--accent-primary)]/50"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-elevated)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/35">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-lg">
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    </span>
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-2 p-4">
                  <h3 className="line-clamp-2 text-sm font-medium leading-snug text-[var(--text-primary)]">
                    {v.title}
                  </h3>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                    <span>{v.channelName}</span>
                    {dateText && <span>{dateText}</span>}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
