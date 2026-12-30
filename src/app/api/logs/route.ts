import { jsonOk, jsonServerError, jsonValidationError } from '@/lib/http';
import { LogUpdateSchema } from '@/lib/schemas';
import { getRecentLogs, recordDailyLog } from '@/services/logs.service';

export async function GET() {
  try {
    return jsonOk({ logs: getRecentLogs() });
  } catch (err) {
    return jsonServerError(err, 'Failed to load logs');
  }
}

export async function POST(request: Request) {
  try {
    const parsed = LogUpdateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    return jsonOk({ log: recordDailyLog(parsed.data) });
  } catch (err) {
    return jsonServerError(err, 'Failed to update log');
  }
}
