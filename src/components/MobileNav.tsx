'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Settings, X } from 'lucide-react';
import { useBodyScrollLock } from '@/lib/useBodyScrollLock';
import type { NavItemConfig } from './DesktopNav';

export function MobileNav({
  pathname,
  primaryTabs,
  moreItems,
  onOpenSettings,
}: {
  pathname: string;
  primaryTabs: readonly NavItemConfig[];
  moreItems: readonly NavItemConfig[];
  onOpenSettings: () => void;
}) {
  const [moreOpen, setMoreOpen] = useState(false);

  useBodyScrollLock(moreOpen);

  useEffect(() => {
    if (!moreOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [moreOpen]);

  return (
    <>
      <div className="print:hidden pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 px-4 md:hidden">
        <nav
          aria-label="Mobile"
          className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 p-1 shadow-[var(--shadow-elevated)] backdrop-blur-2xl"
        >
          {primaryTabs.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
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
            onClick={() => setMoreOpen(true)}
            className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium whitespace-nowrap transition-colors ${
              moreOpen || moreItems.some((i) => i.href === pathname)
                ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <MoreHorizontal className="h-4 w-4" />
            <span>More</span>
          </button>
        </nav>
      </div>

      {moreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="More navigation"
        >
          <div
            aria-hidden="true"
            onClick={() => setMoreOpen(false)}
            className="fixed inset-0 touch-none bg-black/45 backdrop-blur-sm"
          />
          <div className="relative z-10 max-h-[85dvh] w-full overflow-y-auto overscroll-contain touch-pan-y rounded-t-3xl border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[var(--shadow-elevated)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-normal">More</h2>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMoreOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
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
                  setMoreOpen(false);
                  onOpenSettings();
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
    </>
  );
}
