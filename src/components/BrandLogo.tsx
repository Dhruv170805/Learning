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
      <g transform="translate(-1.5 1)">
        <path
          d="M16.5 25.5L20.5 22V40"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M25.5 22H35L28.5 40"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="41" y1="26.5" x2="41" y2="35.5" stroke={`url(#${waveId})`} strokeWidth="3.5" strokeLinecap="round" />
        <line x1="46" y1="20.5" x2="46" y2="41.5" stroke={`url(#${waveId})`} strokeWidth="3.5" strokeLinecap="round" />
        <line x1="51" y1="24.5" x2="51" y2="37.5" stroke={`url(#${waveId})`} strokeOpacity="0.85" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
