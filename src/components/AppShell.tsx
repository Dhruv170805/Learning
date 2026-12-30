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
  Newspaper,
  Mic,
  Brain,
  PenLine,
  GitCompareArrows,
  Award,
  GraduationCap,
  LogOut,
} from 'lucide-react';
import { LANGUAGES } from '@/lib/languages';
import { UiLangProvider, useUiLang } from '@/lib/i18n';
import type { Language, RemindersConfig } from '@/lib/schemas';

function SeventeenCadenceLogo() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="cadenceBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D9488" />
          <stop offset="55%" stopColor="#0F766E" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        <linearGradient id="cadenceWave" x1="46" y1="21" x2="52" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#cadenceBg)" />
      <path d="M14 14H50C52.2 14 54 15.8 54 18V42C54 44.2 52.2 46 50 46H25L16 52V46H14C11.8 46 10 44.2 10 42V18C10 15.8 11.8 14 14 14Z" fill="white" fillOpacity="0.08" stroke="white" strokeOpacity="0.24" strokeWidth="1.4" />
      <path d="M16.5 25.5L20.5 22V40" stroke="white" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25.5 22H35L28.5 40" stroke="white" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="40.5" y1="27" x2="40.5" y2="35" stroke="url(#cadenceWave)" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="45.5" y1="21.5" x2="45.5" y2="40.5" stroke="url(#cadenceWave)" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="50.5" y1="25" x2="50.5" y2="37" stroke="url(#cadenceWave)" strokeOpacity="0.82" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

function ShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthPage = pathname === '/login' || pathname === '/reset-password';
  const { uiLang, setUiLang, t } = useUiLang();
  const [dark, setDark] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [dueBanner, setDueBanner] = useState<Language | null>(null);
  const [reminders, setReminders] = useState<RemindersConfig | null>(null);

  const navItems = [
    { href: '/', label: t.nav.today, icon: LayoutDashboard },
    { href: '/learn', label: t.nav.learn, icon: BookOpen },
    { href: '/news', label: t.nav.news, icon: Newspaper },
    { href: '/speak', label: t.nav.speak, icon: Mic },
    { href: '/think', label: t.nav.think, icon: Brain },
    { href: '/write', label: t.nav.write, icon: PenLine },
    { href: '/bridge', label: t.nav.bridge, icon: GitCompareArrows },
    { href: '/ielts', label: t.nav.ielts, icon: GraduationCap },
    { href: '/awards', label: t.nav.awards, icon: Award },
  ] as const;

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
    const tick = () => {
      const current = new Date();
      setNow(current);
      if (!reminders) return;
      const hhmm = `${String(current.getHours()).padStart(2, '0')}:${String(current.getMinutes()).padStart(2, '0')}`;
      const langs: Language[] = ['en', 'fr', 'de'];
      for (const lang of langs) {
        if (reminders[lang] === hhmm) {
          const key = `notified-${hhmm}-${lang}`;
          if (!sessionStorage.getItem(key)) {
            sessionStorage.setItem(key, '1');
            setDueBanner(lang);
            if (
              reminders.notificationsEnabled &&
              typeof Notification !== 'undefined' &&
              Notification.permission === 'granted'
            ) {
              new Notification(`${LANGUAGES[lang].name} Practice Time`, {
                body: `Time for your ${LANGUAGES[lang].blockLabel}.`,
              });
            }
          }
        }
      }
    };
    const init = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(init);
      clearInterval(id);
    };
  }, [reminders]);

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
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-[var(--text-primary)] whitespace-nowrap"
            >
              <SeventeenCadenceLogo />
              <span className="text-base font-semibold tracking-tight">17Cadence</span>
            </Link>

            <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Interface language"
                className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5 text-[11px] font-semibold"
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

              <span className="hidden sm:inline text-xs font-medium text-[var(--text-secondary)] tabular-nums">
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
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {dueBanner && (
          <div className="print:hidden mx-auto mt-4 w-full max-w-6xl px-5 sm:px-8">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm backdrop-blur-md">
              <div className="flex items-center gap-2.5">
                <Bell className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                <span>
                  Time for your <strong>{LANGUAGES[dueBanner].name}</strong> session.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/speak"
                  onClick={() => setDueBanner(null)}
                  className="rounded-lg bg-[var(--text-primary)] px-3 py-1.5 text-xs font-medium text-[var(--bg-canvas)]"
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

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-6 pb-24 sm:px-8 sm:py-8 print:max-w-none print:p-8 print:m-0">
          {children}
        </main>

        <footer className="print:hidden hidden sm:block border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-8 py-5 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-2.5">
              <SeventeenCadenceLogo />
              <span>
                <strong className="font-medium text-[var(--text-primary)]">17Cadence</strong> • © {new Date().getFullYear()} 17.Bugs Studio •{' '}
                <span className="font-mono-num">
                  v{process.env.NEXT_PUBLIC_APP_VERSION || '0.1.0'} · build {process.env.NEXT_PUBLIC_BUILD_NUMBER || 'local'}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-5">
              <Link href="/learn" className="hover:text-[var(--text-primary)]">
                {t.nav.learn}
              </Link>
              <Link href="/speak" className="hover:text-[var(--text-primary)]">
                {t.nav.speak}
              </Link>
              <Link href="/write" className="hover:text-[var(--text-primary)]">
                {t.nav.write}
              </Link>
              <a href="/api/export" className="hover:text-[var(--text-primary)]">
                {t.footer.exportBackup}
              </a>
            </div>
          </div>
        </footer>

        <nav
          aria-label="Mobile"
          className="print:hidden fixed inset-x-0 bottom-0 z-40 flex md:hidden items-center overflow-x-auto border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[54px] min-w-[60px] flex-1 flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10px] font-medium whitespace-nowrap ${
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
        </nav>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <UiLangProvider>
      <ShellInner>{children}</ShellInner>
    </UiLangProvider>
  );
}
