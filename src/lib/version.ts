/**
 * Single Source of Truth (SSoT) for app version and build timestamp.
 * Both values are injected automatically at build time inside next.config.ts.
 */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? '0.0.0';
export const BUILD_NUMBER = process.env.NEXT_PUBLIC_BUILD_NUMBER ?? 'dev';
export const VERSION_LABEL = `v${APP_VERSION} · build ${BUILD_NUMBER}`;
