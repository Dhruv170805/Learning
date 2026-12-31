'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sun,
  Moon,
  Monitor,
  Bell,
  LayoutDashboard,
  BookOpen,
  Tv,
  Newspaper,
  Mic,
  Brain,
  PenLine,
  GitCompareArrows,
  Award,
  GraduationCap,
  LogOut,
  Settings,
  WifiOff,
} from 'lucide-react';
import { getLocalDateString, LANGUAGES } from '@/lib/languages';
import { UiLangProvider, useUiLang } from '@/lib/i18n';
import { LearningLanguagesProvider } from '@/lib/learningLanguages';
import { VERSION_LABEL } from '@/lib/version';
import { sendNativeNotification } from '@/lib/notifications';
import { BrandLogo } from '@/components/BrandLogo';
import { DesktopNav } from '@/components/DesktopNav';
import { MobileNav } from '@/components/MobileNav';
import { SettingsDrawer } from '@/components/SettingsDrawer';
import { UpdateBanner } from '@/components/UpdateBanner';
import type { Language, RemindersConfig } from '@/lib/schemas';

const NAV_ORDER = [
  '/',
  '/learn',
  '/news',
  '/speak',
  '/think',
  '/write',
  '/watch',
  '/bridge',
  '/ielts',
  '/awards',
  '/settings',
];

const PUBLIC_CHROME_PATHS = ['/login', '/reset-password', '/privacy', '/terms', '/cookies'];

function ShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthPage = PUBLIC_CHROME_PATHS.includes(pathname);
  const { uiLang, setUiLang, t } = useUiLang();
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('system');
  const [dueBanner, setDueBanner] = useState<{ lang: Language; body: string } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reminders, setReminders] = useState<RemindersConfig | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [slideDir, setSlideDir] = useState<'right' | 'left'>('right');
  const prevIndexRef = React.useRef<number>(NAV_ORDER.indexOf(pathname));
  const lastCheckedMinuteRef = React.useRef<string>('');

  const desktopPrimary = [
    { href: '/', label: t.nav.today, icon: LayoutDashboard },
    { href: '/learn', label: t.nav.learn, icon: BookOpen },
    { href: '/speak', label: t.nav.speak, icon: Mic },
    { href: '/think', label: t.nav.think, icon: Brain },
    { href: '/write', label: t.nav.write, icon: PenLine },
    { href: '/ielts', label: t.nav.ielts, icon: GraduationCap },
  ] as const;

  const mobilePrimary = [
    { href: '/', label: t.nav.today, icon: LayoutDashboard },
    { href: '/learn', label: t.nav.learn, icon: BookOpen },
    { href: '/speak', label: t.nav.speak, icon: Mic },
    { href: '/write', label: t.nav.write, icon: PenLine },
  ] as const;

  const mobileMore = [
    { href: '/watch', label: t.nav.watch, icon: Tv },
    { href: '/news', label: t.nav.news, icon: Newspaper },
    { href: '/think', label: t.nav.think, icon: Brain },
    { href: '/bridge', label: t.nav.bridge, icon: GitCompareArrows },
    { href: '/ielts', label: t.nav.ielts, icon: GraduationCap },
    { href: '/awards', label: t.nav.awards, icon: Award },
  ] as const;

  useEffect(() => {
    const sync = () => setIsOffline(!navigator.onLine);
    const timer = setTimeout(sync, 0);
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('cadence-theme');
    const mode: 'light' | 'dark' | 'system' =
      saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = (m: 'light' | 'dark' | 'system') => {
      const isDark = m === 'dark' || (m === 'system' && media.matches);
      document.documentElement.classList.toggle('dark', isDark);
    };

    applyTheme(mode);
    const timer = setTimeout(() => setThemeMode(mode), 0);

    const onMediaChange = () => {
      const current = localStorage.getItem('cadence-theme');
      if (!current || current === 'system') applyTheme('system');
    };
    media.addEventListener('change', onMediaChange);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    return () => {
      clearTimeout(timer);
      media.removeEventListener('change', onMediaChange);
    };
  }, []);

  useEffect(() => {
    const nextIdx = NAV_ORDER.indexOf(pathname);
    const prevIdx = prevIndexRef.current;
    if (nextIdx !== -1 && prevIdx !== -1 && nextIdx !== prevIdx) {
      const dir = nextIdx > prevIdx ? 'right' : 'left';
      const timer = setTimeout(() => setSlideDir(dir), 0);
      prevIndexRef.current = nextIdx;
      return () => clearTimeout(timer);
    }
    if (nextIdx !== -1) prevIndexRef.current = nextIdx;
  }, [pathname]);

  useEffect(() => {
    if (isAuthPage) return;
    const tick = () => {
      const current = new Date();
      if (!reminders) return;
      const date = getLocalDateString(current);
      const hhmm = `${String(current.getHours()).padStart(2, '0')}:${String(current.getMinutes()).padStart(2, '0')}`;
      const minuteKey = `${date}T${hhmm}`;
      if (lastCheckedMinuteRef.current === minuteKey) return;
      if (reminders.en !== hhmm && reminders.fr !== hhmm && reminders.de !== hhmm) return;
      lastCheckedMinuteRef.current = minuteKey;

      fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'check', date, hhmm }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const due = data?.due as { lang: Language; title: string; body: string; url: string } | null;
          if (!due) return;
          setDueBanner({ lang: due.lang, body: due.body });
          if (data.notificationsEnabled) {
            sendNativeNotification(due.title, due.body, due.url).catch(() => {});
          }
        })
        .catch(() => {});
    };
    const init = setTimeout(tick, 0);
    const id = setInterval(tick, 15_000);
    return () => {
      clearTimeout(init);
      clearInterval(id);
    };
  }, [reminders, isAuthPage]);

  useEffect(() => {
    if (isAuthPage) return;
    fetch('/api/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.reminders) setReminders(data.reminders);
      })
      .catch(() => {});

    if (NAV_ORDER.includes(pathname) && pathname !== '/settings') {
      fetch('/api/state', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeState: { lastPath: pathname } }),
      }).catch(() => {});
    }
  }, [pathname, isAuthPage]);

  const handleSignOut = async () => {
    await fetch('/api/auth/signout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const toggleTheme = () => {
    const next: 'light' | 'dark' | 'system' =
      themeMode === 'light' ? 'dark' : themeMode === 'dark' ? 'system' : 'light';
    setThemeMode(next);
    localStorage.setItem('cadence-theme', next);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = next === 'dark' || (next === 'system' && prefersDark);
    document.documentElement.classList.toggle('dark', isDark);
  };

  if (isAuthPage) {
    return (
      <div className="relative min-h-[100dvh] flex flex-col">
        <div className="studio-backdrop" aria-hidden="true" />
        <main className="relative z-10 flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="relative min-h-[100dvh] flex flex-col">
      <div className="studio-backdrop" aria-hidden="true" />

      <div className="relative z-10 flex min-h-[100dvh] flex-col">
        <header className="print:hidden sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xl pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 py-3 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:gap-4 sm:px-8">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2.5 text-[var(--text-primary)] whitespace-nowrap"
            >
              <BrandLogo size={32} />
              <span className="text-base font-semibold tracking-tight">17Cadence</span>
            </Link>

            <DesktopNav
              pathname={pathname}
              primaryItems={desktopPrimary}
              secondaryItems={[]}
            />

            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <div
                role="group"
                aria-label="Interface language"
                className="hidden sm:inline-flex shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5 text-[11px] font-semibold"
              >
                {(['en', 'fr', 'de'] as Language[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setUiLang(code)}
                    className={`rounded-md px-2 py-1 uppercase transition-colors ${
                      uiLang === code
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>

              <Link
                href="/awards"
                aria-label="Milestones and certificates"
                title="Awards"
                className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] ${
                  pathname === '/awards'
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Award className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Color theme: ${themeMode}`}
                title={`Theme: ${themeMode === 'system' ? 'System (Auto)' : themeMode === 'dark' ? 'Dark' : 'Light'} — click to switch`}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                {themeMode === 'light' ? (
                  <Sun className="h-4 w-4" />
                ) : themeMode === 'dark' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Monitor className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Studio settings"
                title="Settings"
                className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] ${
                  settingsOpen || pathname === '/settings'
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Settings className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-rose-500 transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <UpdateBanner />

        {isOffline && (
          <div className="print:hidden mx-auto mt-4 w-full max-w-6xl pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8">
            <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-700 dark:text-amber-300 backdrop-blur-md">
              <WifiOff className="h-4 w-4 shrink-0" />
              <span>You are offline. Practice continues locally and will sync when you reconnect.</span>
            </div>
          </div>
        )}

        {dueBanner && (
          <div className="print:hidden mx-auto mt-4 w-full max-w-6xl pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <Bell className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                <span>
                  Time for <strong>{LANGUAGES[dueBanner.lang].name}</strong> — {dueBanner.body}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/speak"
                  onClick={() => setDueBanner(null)}
                  className="rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-medium text-[var(--accent-contrast)]"
                >
                  Open
                </Link>
                <button
                  type="button"
                  onClick={() => setDueBanner(null)}
                  className="px-2 py-1.5 text-xs text-[var(--text-secondary)]"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl min-h-[calc(100dvh-10rem)] flex-1 pt-6 pb-8 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-8 print:max-w-none print:min-h-0 print:p-8 print:m-0">
          <div
            key={pathname}
            className={slideDir === 'right' ? 'cadence-slide-right' : 'cadence-slide-left'}
          >
            {children}
          </div>
        </main>

        <footer className="print:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] text-center text-xs text-[var(--text-secondary)] sm:flex-row sm:justify-between sm:px-8 sm:py-6 sm:text-left">
            <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:gap-2.5">
              <BrandLogo size={28} />
              <div className="flex flex-col items-center gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                <span className="whitespace-nowrap">
                  <strong className="font-semibold text-[var(--text-primary)]">17Cadence</strong>{' '}
                  • © {new Date().getFullYear()} 17.Bugs Studio
                </span>
                <span className="hidden sm:inline" aria-hidden="true">•</span>
                <span className="font-mono-num whitespace-nowrap text-[11px] opacity-80">
                  {VERSION_LABEL}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 font-medium">
              <Link href="/privacy" className="hover:text-[var(--text-primary)]">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-[var(--text-primary)]">
                Terms
              </Link>
              <Link href="/cookies" className="hover:text-[var(--text-primary)]">
                Cookies
              </Link>
            </div>
          </div>
        </footer>

        <MobileNav
          pathname={pathname}
          primaryTabs={mobilePrimary}
          moreItems={mobileMore}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <UiLangProvider>
      <LearningLanguagesProvider>
        <ShellInner>{children}</ShellInner>
      </LearningLanguagesProvider>
    </UiLangProvider>
  );
}
