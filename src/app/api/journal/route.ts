import { jsonOk, jsonServerError, jsonValidationError } from '@/lib/http';
import { JournalCreateSchema } from '@/lib/schemas';
import { createJournalEntry, listJournalEntries } from '@/services/journal.service';

export async function GET(request: Request) {
  try {
    const lang = new URL(request.url).searchParams.get('lang') ?? undefined;
    return jsonOk({ entries: listJournalEntries(lang) });
  } catch (err) {
    return jsonServerError(err, 'Failed to load journals');
  }
}

export async function POST(request: Request) {
  try {
    const parsed = JournalCreateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    return jsonOk({ id: createJournalEntry(parsed.data) }, 201);
  } catch (err) {
    return jsonServerError(err, 'Failed to save journal entry');
  }
}
