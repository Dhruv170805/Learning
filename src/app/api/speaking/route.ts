import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { SpeakingSessionSchema } from '@/lib/schemas';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import {
  createSpeakingSession,
  getRecentSpeakingSessions,
} from '@/services/speaking.service';

export async function GET() {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    return jsonOk({ sessions: await getRecentSpeakingSessions(supabase, user.id) });
  } catch (err) {
    return jsonServerError(err, 'Failed to load speaking sessions');
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const parsed = SpeakingSessionSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    const id = await createSpeakingSession(supabase, user.id, parsed.data);
    return jsonOk({ id }, 201);
  } catch (err) {
    return jsonServerError(err, 'Failed to save speaking session');
  }
}
