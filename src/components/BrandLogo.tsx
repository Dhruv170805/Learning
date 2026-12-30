'use client';

import React, { useId } from 'react';

export function BrandLogo({ size = 32, className = '' }: { size?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `${uid}-bg`;
  const waveId = `${uid}-wave`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D9488" />
          <stop offset="55%" stopColor="#0F766E" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
        <linearGradient id={waveId} x1="46" y1="21" x2="52" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${bgId})`} />
      <path
        d="M14 14H50C52.2 14 54 15.8 54 18V42C54 44.2 52.2 46 50 46H25L16 52V46H14C11.8 46 10 44.2 10 42V18C10 15.8 11.8 14 14 14Z"
        fill="white"
        fillOpacity="0.08"
        stroke="white"
        strokeOpacity="0.24"
        strokeWidth="1.4"
      />
      <path
        d="M16.5 25.5L20.5 22V40"
        stroke="white"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.5 22H35L28.5 40"
        stroke="white"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="40.5" y1="27" x2="40.5" y2="35" stroke={`url(#${waveId})`} strokeWidth="3.2" strokeLinecap="round" />
      <line x1="45.5" y1="21.5" x2="45.5" y2="40.5" stroke={`url(#${waveId})`} strokeWidth="3.2" strokeLinecap="round" />
      <line x1="50.5" y1="25" x2="50.5" y2="37" stroke={`url(#${waveId})`} strokeOpacity="0.82" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
