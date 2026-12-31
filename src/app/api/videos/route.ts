import { z } from 'zod';
import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { LanguageSchema } from '@/lib/schemas';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import { fetchYouTubeLessons, type VideoChannelId } from '@/services/youtube.service';

const ChannelSchema = z
  .enum([
    'bbc_english',
    'ted_ed',
    'lucy',
    'easy_french',
    'alexa',
    'inner_french',
    'easy_german',
    'dw_german',
    'anja',
  ])
  .optional();

export async function GET(request: Request) {
  try {
    const { user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const { searchParams } = new URL(request.url);
    const parsedLang = LanguageSchema.safeParse(searchParams.get('lang') ?? 'en');
    if (!parsedLang.success) return jsonValidationError(parsedLang.error);

    const parsedChannel = ChannelSchema.safeParse(searchParams.get('channel') ?? undefined);
    if (!parsedChannel.success) return jsonValidationError(parsedChannel.error);

    const result = await fetchYouTubeLessons(
      parsedLang.data,
      parsedChannel.data as VideoChannelId | undefined
    );
    return jsonOk(result, 200, {
      'Cache-Control': 'private, max-age=900, stale-while-revalidate=1800',
    });
  } catch (err) {
    return jsonServerError(err, 'Failed to fetch YouTube lessons');
  }
}
