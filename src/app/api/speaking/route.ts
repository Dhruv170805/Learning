import { jsonOk, jsonServerError, jsonValidationError } from '@/lib/http';
import { SpeakingSessionSchema } from '@/lib/schemas';
import {
  createSpeakingSession,
  getRecentSpeakingSessions,
} from '@/services/speaking.service';

export async function GET() {
  try {
    return jsonOk({ sessions: getRecentSpeakingSessions() });
  } catch (err) {
    return jsonServerError(err, 'Failed to load speaking sessions');
  }
}

export async function POST(request: Request) {
  try {
    const parsed = SpeakingSessionSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    const id = createSpeakingSession(parsed.data);
    return jsonOk({ id }, 201);
  } catch (err) {
    return jsonServerError(err, 'Failed to save speaking session');
  }
}
