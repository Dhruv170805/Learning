import { NextResponse } from 'next/server';
import { jsonServerError, jsonUnauthorized } from '@/lib/http';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import { exportAllProgress } from '@/services/export.service';

export async function GET() {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const payload = await exportAllProgress(supabase, user.id);
    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="17cadence-progress-backup.json"',
      },
    });
  } catch (err) {
    return jsonServerError(err, 'Failed to export progress');
  }
}
