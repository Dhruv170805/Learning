import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center space-y-4">
      <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
        404 • Not Found
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="max-w-md text-sm text-[var(--text-secondary)]">
        This page does not exist in 17Cadence. Return to your daily studio to continue practicing.
      </p>
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-medium text-white"
      >
        Back to Today
      </Link>
    </div>
  );
}
