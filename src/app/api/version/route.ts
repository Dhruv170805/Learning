import { NextResponse } from 'next/server';
import { APP_VERSION, BUILD_NUMBER, VERSION_LABEL } from '@/lib/version';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      version: APP_VERSION,
      buildNumber: BUILD_NUMBER,
      label: VERSION_LABEL,
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}
