import { z } from 'zod';
import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import { getSmartStudyPlan, saveSmartStudyPlan } from '@/services/plan.service';

const SavePlanSchema = z.object({
  cadence: z.enum(['daily', 'weekly']),
  totalDailyMinutes: z.number().int().min(10).max(180),
  window: z.enum(['morning', 'balanced', 'evening']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function GET(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') ?? undefined;
    const plan = await getSmartStudyPlan(
      supabase,
      user.id,
      user.user_metadata?.learning_languages,
      date,
      {
        study_cadence: user.user_metadata?.study_cadence,
        study_daily_minutes: user.user_metadata?.study_daily_minutes,
      }
    );
    return jsonOk({ plan });
  } catch (err) {
    return jsonServerError(err, 'Failed to load study plan');
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const parsed = SavePlanSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    const plan = await saveSmartStudyPlan(
      supabase,
      user.id,
      {
        cadence: parsed.data.cadence,
        totalDailyMinutes: parsed.data.totalDailyMinutes,
        window: parsed.data.window,
      },
      user.user_metadata?.learning_languages,
      parsed.data.date
    );
    return jsonOk({ plan });
  } catch (err) {
    return jsonServerError(err, 'Failed to save study plan');
  }
}
