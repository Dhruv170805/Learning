import { z } from 'zod';
import { jsonOk, jsonServerError, jsonValidationError } from '@/lib/http';
import { LanguageSchema } from '@/lib/schemas';
import { lookupWordLive } from '@/services/dictionary.service';

const QuerySchema = z.object({
  word: z.string().min(1).max(120),
  lang: LanguageSchema,
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = QuerySchema.safeParse({
      word: searchParams.get('word'),
      lang: searchParams.get('lang'),
    });
    if (!parsed.success) return jsonValidationError(parsed.error);

    const result = await lookupWordLive(parsed.data.word, parsed.data.lang);
    return jsonOk(result);
  } catch (err) {
    return jsonServerError(err, 'Dictionary lookup failed');
  }
}
