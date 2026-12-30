import { z } from 'zod';
import { jsonOk, jsonServerError, jsonValidationError } from '@/lib/http';
import { LanguageSchema } from '@/lib/schemas';
import { fetchLiveNews } from '@/services/news.service';

const QuerySchema = z.object({
  lang: LanguageSchema.default('en'),
  source: z
    .enum([
      'bbc',
      'guardian',
      'toi',
      'ht',
      'france24',
      'rfi',
      'lemonde',
      'minutes20',
      'tagesschau',
      'dw',
      'spiegel',
      'zeit',
    ])
    .optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = QuerySchema.safeParse({
      lang: searchParams.get('lang') ?? 'en',
      source: searchParams.get('source') ?? undefined,
    });
    if (!parsed.success) return jsonValidationError(parsed.error);

    const data = await fetchLiveNews(parsed.data.lang, parsed.data.source);
    return jsonOk(data);
  } catch (err) {
    return jsonServerError(err, 'Failed to fetch live news');
  }
}
