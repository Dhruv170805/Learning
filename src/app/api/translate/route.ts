import { z } from 'zod';
import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { LanguageSchema } from '@/lib/schemas';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import { translateTrilingual } from '@/services/translate.service';

const TranslateSchema = z.object({
  text: z.string().min(1).max(1000),
  sourceLang: LanguageSchema,
});

export async function POST(request: Request) {
  try {
    const { user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const parsed = TranslateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    const translations = await translateTrilingual(
      parsed.data.text,
      parsed.data.sourceLang
    );
    return jsonOk(translations);
  } catch (err) {
    return jsonServerError(err, 'Translation failed');
  }
}
