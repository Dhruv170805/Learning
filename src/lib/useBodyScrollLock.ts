'use client';

import { useEffect } from 'react';

let activeLocks = 0;
let savedScrollY = 0;
let savedStyles: {
  htmlOverflow: string;
  bodyOverflow: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyOverscroll: string;
} | null = null;

/**
 * Locks background document scrolling while an overlay/drawer/sheet is open.
 * Ref-counted so overlapping transitions (e.g. Mobile "More" sheet -> Settings drawer)
 * never prematurely unlock or lose the user's scroll position.
 */
export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked || typeof window === 'undefined') return;

    const html = document.documentElement;
    const body = document.body;

    if (activeLocks === 0) {
      savedScrollY = window.scrollY;
      savedStyles = {
        htmlOverflow: html.style.overflow,
        bodyOverflow: body.style.overflow,
        bodyPosition: body.style.position,
        bodyTop: body.style.top,
        bodyLeft: body.style.left,
        bodyRight: body.style.right,
        bodyWidth: body.style.width,
        bodyOverscroll: body.style.overscrollBehavior,
      };

      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      body.style.overscrollBehavior = 'none';
      body.style.position = 'fixed';
      body.style.top = `-${savedScrollY}px`;
      body.style.left = '0';
      body.style.right = '0';
      body.style.width = '100%';
    }

    activeLocks += 1;

    return () => {
      activeLocks = Math.max(0, activeLocks - 1);
      if (activeLocks === 0 && savedStyles) {
        html.style.overflow = savedStyles.htmlOverflow;
        body.style.overflow = savedStyles.bodyOverflow;
        body.style.position = savedStyles.bodyPosition;
        body.style.top = savedStyles.bodyTop;
        body.style.left = savedStyles.bodyLeft;
        body.style.right = savedStyles.bodyRight;
        body.style.width = savedStyles.bodyWidth;
        body.style.overscrollBehavior = savedStyles.bodyOverscroll;

        window.scrollTo({ top: savedScrollY, behavior: 'instant' });
        savedStyles = null;
      }
    };
  }, [locked]);
}
