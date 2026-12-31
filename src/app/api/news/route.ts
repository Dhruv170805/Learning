import { z } from 'zod';
import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { LanguageSchema } from '@/lib/schemas';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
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
    const { user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const { searchParams } = new URL(request.url);
    const parsed = QuerySchema.safeParse({
      lang: searchParams.get('lang') ?? 'en',
      source: searchParams.get('source') ?? undefined,
    });
    if (!parsed.success) return jsonValidationError(parsed.error);

    const data = await fetchLiveNews(parsed.data.lang, parsed.data.source);
    return jsonOk(data, 200, {
      'Cache-Control': 'private, max-age=300, stale-while-revalidate=600',
    });
  } catch (err) {
    return jsonServerError(err, 'Failed to fetch live news');
  }
}
