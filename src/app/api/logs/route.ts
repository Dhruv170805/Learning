import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { LogUpdateSchema } from '@/lib/schemas';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import { getRecentLogs, recordDailyLog } from '@/services/logs.service';

export async function GET() {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    return jsonOk({ logs: await getRecentLogs(supabase, user.id) });
  } catch (err) {
    return jsonServerError(err, 'Failed to load logs');
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const parsed = LogUpdateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    return jsonOk({ log: await recordDailyLog(supabase, user.id, parsed.data) });
  } catch (err) {
    return jsonServerError(err, 'Failed to update log');
  }
}
