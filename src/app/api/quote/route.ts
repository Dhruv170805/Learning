import { jsonOk, jsonServerError, jsonUnauthorized } from '@/lib/http';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import { getDailyQuote } from '@/services/quote.service';

export async function GET() {
  try {
    const { user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const quote = await getDailyQuote();
    return jsonOk(quote, 200, {
      'Cache-Control': 'private, max-age=3600, stale-while-revalidate=86400',
    });
  } catch (err) {
    return jsonServerError(err, 'Failed to load daily quote');
  }
}
