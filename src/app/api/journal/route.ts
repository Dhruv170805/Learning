import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { JournalCreateSchema } from '@/lib/schemas';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import { createJournalEntry, listJournalEntries } from '@/services/journal.service';

export async function GET(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const lang = new URL(request.url).searchParams.get('lang') ?? undefined;
    return jsonOk({ entries: await listJournalEntries(supabase, user.id, lang) });
  } catch (err) {
    return jsonServerError(err, 'Failed to load journals');
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const parsed = JournalCreateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    return jsonOk({ id: await createJournalEntry(supabase, user.id, parsed.data) }, 201);
  } catch (err) {
    return jsonServerError(err, 'Failed to save journal entry');
  }
}
