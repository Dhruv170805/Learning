import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { GrammarCheckSchema } from '@/lib/schemas';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import { checkGrammarWithLanguageTool } from '@/services/grammar.service';

export async function POST(request: Request) {
  try {
    const { user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const parsed = GrammarCheckSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    const result = await checkGrammarWithLanguageTool(parsed.data.lang, parsed.data.text);
    return jsonOk(result);
  } catch (err) {
    return jsonServerError(err, 'Grammar check failed');
  }
}
