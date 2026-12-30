import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center space-y-4">
      <p className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
        404 • Not Found
      </p>
      <h1 className="font-editorial text-4xl font-normal leading-[1.1] tracking-[-0.01em]">Page not found</h1>
      <p className="max-w-md text-sm text-[var(--text-secondary)]">
        That page isn’t here. Head back to continue today’s session.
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
