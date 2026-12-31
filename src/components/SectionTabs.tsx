'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export interface SectionTabItem {
  href: string;
  label: string;
}

export function SectionTabs({ items }: { items: readonly SectionTabItem[] }) {
  const pathname = usePathname();

  return (
    <div className="inline-flex flex-wrap rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs font-medium">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex min-h-[36px] items-center rounded-lg px-3.5 py-1.5 whitespace-nowrap transition-colors ${
              active
                ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
