import { z } from 'zod';
import { jsonOk, jsonServerError, jsonValidationError } from '@/lib/http';
import {
  JournalDraftSchema,
  LanguageSchema,
  RemindersSchema,
  ResumeStateSchema,
} from '@/lib/schemas';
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
    return jsonOk(getStudioState());
  } catch (err) {
    return jsonServerError(err, 'Failed to load state');
  }
}

export async function PATCH(request: Request) {
  try {
    const parsed = PatchStateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    patchStudioState(parsed.data);
    return jsonOk({ ok: true });
  } catch (err) {
    return jsonServerError(err, 'Failed to update state');
  }
}
