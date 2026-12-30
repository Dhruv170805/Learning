'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Lock, Printer } from 'lucide-react';
import {
  evaluateCertificates,
  evaluateMilestones,
  type CertificateTier,
  type ProgressSnapshot,
} from '@/lib/milestones';
import { createClient } from '@/lib/supabase/client';

function CertificateLogoMark() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mx-auto"
    >
      <defs>
        <linearGradient id="certLogoBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D9488" />
          <stop offset="55%" stopColor="#0F766E" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        <linearGradient id="certLogoWave" x1="46" y1="21" x2="52" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#certLogoBg)" />
      <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="15.25" stroke="white" strokeOpacity="0.16" strokeWidth="1.5" />
      <path d="M14 14H50C52.2 14 54 15.8 54 18V42C54 44.2 52.2 46 50 46H25L16 52V46H14C11.8 46 10 44.2 10 42V18C10 15.8 11.8 14 14 14Z" fill="white" fillOpacity="0.08" stroke="white" strokeOpacity="0.24" strokeWidth="1.4" />
      <path d="M16.5 25.5L20.5 22V40" stroke="white" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25.5 22H35L28.5 40" stroke="white" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="40.5" y1="27" x2="40.5" y2="35" stroke="url(#certLogoWave)" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="45.5" y1="21.5" x2="45.5" y2="40.5" stroke="url(#certLogoWave)" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="50.5" y1="25" x2="50.5" y2="37" stroke="url(#certLogoWave)" strokeOpacity="0.82" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

function buildCertificateSvg(
  cert: CertificateTier,
  learnerName: string,
  snapshot: ProgressSnapshot,
  year: number
): string {
  const safeName = (learnerName || 'Personal Learner').replace(/[<>&"]/g, '');
  const statusText = cert.unlocked
    ? 'Verified Complete'
    : `In Progress (${cert.progressPct}%)`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="780" viewBox="0 0 1200 780">
  <defs>
    <linearGradient id="cbg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0D9488"/>
      <stop offset="55%" stop-color="#0F766E"/>
      <stop offset="100%" stop-color="#064E3B"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="780" fill="#F6F8F7"/>
  <rect x="36" y="36" width="1128" height="708" rx="24" fill="#FFFFFF" stroke="#0F766E" stroke-opacity="0.35" stroke-width="2.5"/>
  <g transform="translate(568, 86)">
    <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#cbg)"/>
    <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="15.25" stroke="white" stroke-opacity="0.16" stroke-width="1.5"/>
    <path d="M14 14H50C52.2 14 54 15.8 54 18V42C54 44.2 52.2 46 50 46H25L16 52V46H14C11.8 46 10 44.2 10 42V18C10 15.8 11.8 14 14 14Z" fill="white" fill-opacity="0.08" stroke="white" stroke-opacity="0.24" stroke-width="1.4"/>
    <path d="M16.5 25.5L20.5 22V40" stroke="white" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M25.5 22H35L28.5 40" stroke="white" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="40.5" y1="27" x2="40.5" y2="35" stroke="#5EEAD4" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="45.5" y1="21.5" x2="45.5" y2="40.5" stroke="#5EEAD4" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="50.5" y1="25" x2="50.5" y2="37" stroke="#34D399" stroke-width="3.2" stroke-linecap="round"/>
  </g>
  <text x="600" y="184" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="14" font-weight="600" letter-spacing="3.5" fill="#0F766E">17CADENCE • 17.BUGS STUDIO</text>
  <text x="600" y="255" text-anchor="middle" font-family="Georgia, serif" font-size="42" fill="#18181B">${cert.title}</text>
  <text x="600" y="310" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="17" fill="#52525B">Awarded for consistent trilingual speaking, thinking, and writing practice to</text>
  <text x="600" y="395" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="52" fill="#0F766E">${safeName}</text>
  <line x1="340" y1="428" x2="860" y2="428" stroke="#0F766E" stroke-opacity="0.18"/>
  <text x="600" y="476" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="16" font-weight="600" fill="#18181B">${cert.levelLabel}</text>
  <text x="600" y="508" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="15" fill="#52525B">Requirement: ${cert.requirement}</text>
  <line x1="100" y1="590" x2="1100" y2="590" stroke="#0F766E" stroke-opacity="0.15"/>
  <text x="100" y="635" text-anchor="start" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="15" font-weight="600" fill="#18181B">17.Bugs Studio</text>
  <text x="100" y="660" text-anchor="start" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="14" fill="#52525B">17Cadence Personal Trilingual Studio • © ${year}</text>
  <text x="1100" y="635" text-anchor="end" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="15" font-weight="600" fill="#18181B">${statusText}</text>
  <text x="1100" y="660" text-anchor="end" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="14" fill="#52525B">${snapshot.totalMinutes}m · ${snapshot.totalSpeaks} speaks · ${snapshot.totalJournals} journals</text>
</svg>`;
}

export default function AwardsPage() {
  const [snapshot, setSnapshot] = useState<ProgressSnapshot>({
    totalMinutes: 0,
    streakDays: 0,
    totalSpeaks: 0,
    totalJournals: 0,
    masteredCards: 0,
    totalBridges: 0,
  });
  const [learnerName, setLearnerName] = useState('Personal Learner');
  const [selectedCert, setSelectedCert] = useState<CertificateTier | null>(null);

  useEffect(() => {
    const savedName = localStorage.getItem('cadence-learner-name');
    const t = setTimeout(() => {
      if (savedName) setLearnerName(savedName);
    }, 0);

    let active = true;
    try {
      const supabase = createClient();
      supabase.auth.getUser().then(({ data }) => {
        const metaName = data?.user?.user_metadata?.full_name;
        if (active && !savedName && typeof metaName === 'string' && metaName.trim()) {
          setLearnerName(metaName.trim());
        }
      });
    } catch {
      // ignore if env vars are absent during static render
    }

    fetch('/api/state', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setSnapshot({
          totalMinutes: Math.round((data.totals?.totalSeconds ?? 0) / 60),
          streakDays: data.streakDays ?? 0,
          totalSpeaks: data.totals?.totalSpeaks ?? 0,
          totalJournals: data.totals?.totalJournals ?? 0,
          masteredCards: data.totals?.masteredCards ?? 0,
          totalBridges: data.totals?.totalBridges ?? 0,
        });
      })
      .catch(() => {});

    return () => {
      clearTimeout(t);
      active = false;
    };
  }, []);

  const milestones = evaluateMilestones(snapshot);
  const certificates = evaluateCertificates(snapshot);
  const activeCert = selectedCert ?? certificates[0];
  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  const handleNameChange = (name: string) => {
    setLearnerName(name);
    localStorage.setItem('cadence-learner-name', name);
  };

  const handleDownloadRaster = (cert: CertificateTier, format: 'png' | 'jpeg') => {
    const svgString = buildCertificateSvg(
      cert,
      learnerName,
      snapshot,
      new Date().getFullYear()
    );
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 2400;
      canvas.height = 1560;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#F6F8F7';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const mime = format === 'png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mime, 0.96);
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `17cadence-${cert.id}-certificate.${format === 'png' ? 'png' : 'jpg'}`;
        a.click();
      }
      URL.revokeObjectURL(svgUrl);
    };
    img.src = svgUrl;
  };

  return (
    <div className="space-y-8">
      <section className="print:hidden flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">Milestones &amp; Certificates</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            {unlockedCount} of {milestones.length} milestones earned so far.
          </p>
        </div>

        <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
          <span>Name on Certificate</span>
          <input
            type="text"
            value={learnerName}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Your name"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
        </label>
      </section>

      {/* Milestones & Rewards Grid */}
      <section className="print:hidden grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {milestones.map((m) => {
          const pct = Math.round((m.current / m.target) * 100);
          return (
            <div
              key={m.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-surface)] backdrop-blur-xl space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-medium text-[var(--accent-primary)]">{m.reward}</div>
                  <h2 className="text-lg font-semibold">{m.title}</h2>
                </div>
                {m.unlocked ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                ) : (
                  <Lock className="h-4 w-4 text-[var(--text-secondary)] shrink-0" />
                )}
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-[var(--accent-primary)] transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>{m.targetLabel}</span>
                <span className="tabular-nums">
                  {m.current} / {m.target}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Certificate Tiers + Live Printable Certificate */}
      <section className="space-y-5">
        <div className="print:hidden flex flex-wrap gap-2">
          {certificates.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCert(c)}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
                activeCert.id === c.id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {c.levelLabel} ({c.progressPct}%)
            </button>
          ))}
        </div>

        <div className="rounded-2xl border-2 border-[var(--accent-primary)]/35 bg-[var(--bg-surface)] p-8 sm:p-10 shadow-[var(--shadow-elevated)] backdrop-blur-xl text-center space-y-5 print:shadow-none print:bg-white print:min-h-[calc(100vh-4rem)] print:flex print:flex-col print:justify-between print:p-12">
          <div className="space-y-3">
            <CertificateLogoMark />
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
              17Cadence • 17.Bugs Studio
            </div>
          </div>

          <h2 className="font-editorial text-3xl sm:text-4xl font-normal">{activeCert.title}</h2>

          <p className="text-sm text-[var(--text-secondary)]">
            Awarded for consistent trilingual speaking, thinking, and writing practice to
          </p>

          <div className="font-editorial italic text-4xl text-[var(--accent-primary)] border-b border-[var(--border-subtle)] pb-4 mx-auto max-w-md">
            {learnerName || 'Personal Learner'}
          </div>

          <div className="text-xs text-[var(--text-secondary)] space-y-1">
            <p className="font-semibold text-[var(--text-primary)]">{activeCert.levelLabel}</p>
            <p>Requirement: {activeCert.requirement}</p>
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-5 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between text-left">
            <div>
              <div className="font-semibold text-[var(--text-primary)]">17.Bugs Studio</div>
              <div>17Cadence Personal Trilingual Studio • © {new Date().getFullYear()}</div>
            </div>
            <div className="sm:text-right">
              <div className="font-semibold text-[var(--text-primary)]">
                {activeCert.unlocked
                  ? 'Verified Complete'
                  : `In Progress (${activeCert.progressPct}%)`}
              </div>
              <div>
                {snapshot.totalMinutes}m · {snapshot.totalSpeaks} speaks · {snapshot.totalJournals} journals
              </div>
            </div>
          </div>

          <div className="print:hidden flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleDownloadRaster(activeCert, 'png')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-[var(--accent-contrast)] shadow-[var(--shadow-cta)]"
            >
              <Download className="h-4 w-4" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadRaster(activeCert, 'jpeg')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium hover:bg-[var(--bg-elevated)]"
            >
              <Download className="h-4 w-4" />
              <span>Download JPG</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium hover:bg-[var(--bg-elevated)]"
            >
              <Printer className="h-4 w-4" />
              <span>Save PDF / Print</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
