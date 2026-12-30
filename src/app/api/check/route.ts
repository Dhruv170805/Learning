import { jsonOk, jsonServerError, jsonValidationError } from '@/lib/http';
import { GrammarCheckSchema } from '@/lib/schemas';
import { checkGrammarWithLanguageTool } from '@/services/grammar.service';

export async function POST(request: Request) {
  try {
    const parsed = GrammarCheckSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    const result = await checkGrammarWithLanguageTool(parsed.data.lang, parsed.data.text);
    return jsonOk(result);
  } catch (err) {
    return jsonServerError(err, 'Grammar check failed');
  }
}
