import { z } from 'zod';
import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import {
  JournalDraftSchema,
  LanguageSchema,
  RemindersSchema,
  ResumeStateSchema,
} from '@/lib/schemas';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import { getStudioState, patchStudioState } from '@/services/state.service';

const PatchStateSchema = z.object({
  resumeState: ResumeStateSchema.partial().optional(),
  reminders: RemindersSchema.optional(),
  journalDraft: z
    .object({
      lang: LanguageSchema,
      draft: JournalDraftSchema,
    })
    .optional(),
});

export async function GET() {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    return jsonOk(await getStudioState(supabase, user.id));
  } catch (err) {
    return jsonServerError(err, 'Failed to load state');
  }
}

export async function PATCH(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const parsed = PatchStateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    await patchStudioState(supabase, user.id, parsed.data);
    return jsonOk({ ok: true });
  } catch (err) {
    return jsonServerError(err, 'Failed to update state');
  }
}
