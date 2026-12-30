import { z } from 'zod';
import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { LanguageSchema } from '@/lib/schemas';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import {
  buildServerProgressReminder,
  checkAndClaimDueReminder,
  shuffleUserReminders,
} from '@/services/reminders.service';

const ReminderActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('shuffle') }),
  z.object({
    action: z.literal('check'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    hhmm: z.string().regex(/^\d{2}:\d{2}$/),
  }),
]);

export async function GET(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const { searchParams } = new URL(request.url);
    const langParam = searchParams.get('lang');
    const dateParam = searchParams.get('date') ?? undefined;
    let lang;
    if (langParam) {
      const parsedLang = LanguageSchema.safeParse(langParam);
      if (!parsedLang.success) return jsonValidationError(parsedLang.error);
      lang = parsedLang.data;
    }

    const payload = await buildServerProgressReminder(supabase, user.id, lang, dateParam);
    return jsonOk({ payload });
  } catch (err) {
    return jsonServerError(err, 'Failed to build reminder preview');
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const parsed = ReminderActionSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    if (parsed.data.action === 'shuffle') {
      const reminders = await shuffleUserReminders(supabase, user.id);
      return jsonOk({ reminders });
    }

    const result = await checkAndClaimDueReminder(
      supabase,
      user.id,
      parsed.data.date,
      parsed.data.hhmm
    );
    return jsonOk(result);
  } catch (err) {
    return jsonServerError(err, 'Failed to process reminder action');
  }
}
