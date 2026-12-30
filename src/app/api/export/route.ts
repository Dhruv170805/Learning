import { NextResponse } from 'next/server';
import { jsonServerError } from '@/lib/http';
import { exportAllProgress } from '@/services/export.service';

export async function GET() {
  try {
    const payload = exportAllProgress();
    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="trilingual-progress-backup.json"',
      },
    });
  } catch (err) {
    return jsonServerError(err, 'Failed to export progress');
  }
}
