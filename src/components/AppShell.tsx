'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sun,
  Moon,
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
  ChevronDown,
  WifiOff,
  MoreHorizontal,
  X,
} from 'lucide-react';
import { getLocalDateString, LANGUAGES } from '@/lib/languages';
import { UiLangProvider, useUiLang } from '@/lib/i18n';
import { LearningLanguagesProvider } from '@/lib/learningLanguages';
import { VERSION_LABEL } from '@/lib/version';
import { sendNativeNotification } from '@/lib/notifications';
import { BrandLogo } from '@/components/BrandLogo';
import { SettingsDrawer } from '@/components/SettingsDrawer';
import type { Language, RemindersConfig } from '@/lib/schemas';

function ShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthPage =
    pathname === '/login' ||
    pathname === '/reset-password' ||
    pathname === '/privacy' ||
    pathname === '/terms' ||
    pathname === '/cookies';
  const { uiLang, setUiLang, t } = useUiLang();
  const [dark, setDark] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [dueBanner, setDueBanner] = useState<{ lang: Language; body: string } | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const moreRef = React.useRef<HTMLDivElement>(null);
  const lastCheckedMinuteRef = React.useRef<string>('');
  const [reminders, setReminders] = useState<RemindersConfig | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const sync = () => setIsOffline(!navigator.onLine);
    const t = setTimeout(sync, 0);
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      clearTimeout(t);
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  const navItems = [
    { href: '/', label: t.nav.today, icon: LayoutDashboard },
    { href: '/learn', label: t.nav.learn, icon: BookOpen },
    { href: '/news', label: t.nav.news, icon: Newspaper },
    { href: '/speak', label: t.nav.speak, icon: Mic },
    { href: '/think', label: t.nav.think, icon: Brain },
    { href: '/write', label: t.nav.write, icon: PenLine },
    { href: '/watch', label: t.nav.watch, icon: Tv },
    { href: '/bridge', label: t.nav.bridge, icon: GitCompareArrows },
    { href: '/ielts', label: t.nav.ielts, icon: GraduationCap },
    { href: '/awards', label: t.nav.awards, icon: Award },
  ] as const;

  const primaryNavItems = navItems.slice(0, 6);
  const secondaryNavItems = navItems.slice(6);

  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);

  useEffect(() => {
    const saved = localStorage.getItem('cadence-theme');
    const prefersDark =
      saved === 'dark' ||
      (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', prefersDark);
    const timer = setTimeout(() => setDark(prefersDark), 0);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isAuthPage) return;
    const tick = () => {
      const current = new Date();
      setNow(current);
      if (!reminders) return;
      const date = getLocalDateString(current);
      const hhmm = `${String(current.getHours()).padStart(2, '0')}:${String(current.getMinutes()).padStart(2, '0')}`;
      const minuteKey = `${date}T${hhmm}`;
      if (lastCheckedMinuteRef.current === minuteKey) return;
      const matchesAny =
        reminders.en === hhmm || reminders.fr === hhmm || reminders.de === hhmm;
      if (!matchesAny) return;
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
    const id = setInterval(tick, 1000);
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

    if (
      pathname === '/' ||
      pathname === '/learn' ||
      pathname === '/watch' ||
      pathname === '/news' ||
      pathname === '/speak' ||
      pathname === '/think' ||
      pathname === '/write' ||
      pathname === '/bridge' ||
      pathname === '/ielts' ||
      pathname === '/awards'
    ) {
      fetch('/api/state', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeState: { lastPath: pathname } }),
      }).catch(() => {});
    }
  }, [pathname, isAuthPage]);

  const navOrder = [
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
  const prevIndexRef = React.useRef<number>(navOrder.indexOf(pathname));
  const [slideDir, setSlideDir] = useState<'right' | 'left'>('right');

  useEffect(() => {
    const nextIdx = navOrder.indexOf(pathname);
    const prevIdx = prevIndexRef.current;
    if (nextIdx !== -1 && prevIdx !== -1 && nextIdx !== prevIdx) {
      const dir = nextIdx > prevIdx ? 'right' : 'left';
      const t = setTimeout(() => setSlideDir(dir), 0);
      prevIndexRef.current = nextIdx;
      return () => clearTimeout(t);
    }
    if (nextIdx !== -1) prevIndexRef.current = nextIdx;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleSignOut = async () => {
    await fetch('/api/auth/signout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem('cadence-theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
  };

  const timeDisplay = now
    ? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '--:--';

  if (isAuthPage) {
    return (
      <div className="relative min-h-screen flex flex-col">
        <div className="studio-backdrop" aria-hidden="true" />
        <main className="relative z-10 flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="studio-backdrop" aria-hidden="true" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="print:hidden sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] backdrop-blur-xl pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 py-3 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[var(--text-primary)] whitespace-nowrap"
            >
              <BrandLogo size={32} />
              <span className="text-base font-semibold tracking-tight">17Cadence</span>
            </Link>

            <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
              {primaryNavItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="hidden xl:flex items-center gap-1">
                {secondaryNavItems.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div ref={moreRef} className="relative xl:hidden">
                <button
                  type="button"
                  aria-expanded={moreOpen}
                  onClick={() => setMoreOpen((o) => !o)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                    secondaryNavItems.some((i) => i.href === pathname)
                      ? 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>More</span>
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
                </button>
                {moreOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-44 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-[var(--shadow-elevated)] backdrop-blur-xl">
                    {secondaryNavItems.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMoreOpen(false)}
                          className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                            active
                              ? 'bg-[var(--accent-primary-soft)] font-medium text-[var(--accent-primary)]'
                              : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <div
                role="group"
                aria-label="Interface language"
                className="inline-flex shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5 text-[11px] font-semibold"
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

              <span className="hidden sm:inline shrink-0 whitespace-nowrap text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                {timeDisplay}
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                aria-label="Studio settings"
                title="Settings"
                className={`flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] ${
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
                className="flex h-9 w-9 items-center justify-center rounded-lg text-rose-500 transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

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

        <main className="mx-auto w-full max-w-6xl min-h-[calc(100dvh-9rem)] flex-1 pt-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:py-8 print:max-w-none print:min-h-0 print:p-8 print:m-0">
          <div
            key={pathname}
            className={slideDir === 'right' ? 'cadence-slide-right' : 'cadence-slide-left'}
          >
            {children}
          </div>
        </main>

        <footer className="print:hidden hidden sm:block border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-8 py-6 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-2.5">
              <BrandLogo size={32} />
              <span>
                <strong className="font-medium text-[var(--text-primary)]">17Cadence</strong> • © {new Date().getFullYear()} 17.Bugs Studio •{' '}
                <span className="font-mono-num">{VERSION_LABEL}</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-5">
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

        {/* Native 5-Tab Mobile Bottom Bar (Zero Horizontal Scrolling) */}
        <nav
          aria-label="Mobile"
          className="print:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
        >
          {[
            { href: '/', label: t.nav.today, icon: LayoutDashboard },
            { href: '/learn', label: t.nav.learn, icon: BookOpen },
            { href: '/speak', label: t.nav.speak, icon: Mic },
            { href: '/watch', label: t.nav.watch, icon: Tv },
          ].map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 py-1.5 text-[10px] font-medium whitespace-nowrap ${
                  active
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMoreOpen(true)}
            className={`flex min-h-[56px] flex-col items-center justify-center gap-1 py-1.5 text-[10px] font-medium whitespace-nowrap ${
              mobileMoreOpen || ['/news', '/think', '/write', '/bridge', '/ielts', '/awards'].includes(pathname)
                ? 'text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <MoreHorizontal className="h-4 w-4" />
            <span>More</span>
          </button>
        </nav>

        {/* Mobile More Bottom Sheet */}
        {mobileMoreOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="More navigation"
          >
            <div
              aria-hidden="true"
              onClick={() => setMobileMoreOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-sm"
            />
            <div className="relative z-10 w-full rounded-t-3xl border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[var(--shadow-elevated)] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-normal">More</h2>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileMoreOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { href: '/news', label: t.nav.news, icon: Newspaper },
                  { href: '/think', label: t.nav.think, icon: Brain },
                  { href: '/write', label: t.nav.write, icon: PenLine },
                  { href: '/bridge', label: t.nav.bridge, icon: GitCompareArrows },
                  { href: '/ielts', label: t.nav.ielts, icon: GraduationCap },
                  { href: '/awards', label: t.nav.awards, icon: Award },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMoreOpen(false)}
                      className={`flex min-h-[48px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
                        active
                          ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="col-span-2 flex min-h-[48px] items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)]"
                >
                  <Settings className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                  <span>Studio Settings &amp; Study Plan</span>
                </button>
              </div>
            </div>
          </div>
        )}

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
