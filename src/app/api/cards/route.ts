import { NextResponse } from 'next/server';
import { jsonOk, jsonServerError, jsonValidationError } from '@/lib/http';
import { CardCreateSchema, CardReviewSchema, LanguageSchema } from '@/lib/schemas';
import { createSrsCard, listSrsCards, reviewSrsCard } from '@/services/cards.service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const langParam = searchParams.get('lang');
    const dueOnly = searchParams.get('due') === 'true';

    let lang;
    if (langParam) {
      const parsedLang = LanguageSchema.safeParse(langParam);
      if (!parsedLang.success) return jsonValidationError(parsedLang.error);
      lang = parsedLang.data;
    }

    return jsonOk({ cards: listSrsCards({ lang, dueOnly }) });
  } catch (err) {
    return jsonServerError(err, 'Failed to load cards');
  }
}

export async function POST(request: Request) {
  try {
    const parsed = CardCreateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    return jsonOk({ id: createSrsCard(parsed.data) }, 201);
  } catch (err) {
    return jsonServerError(err, 'Failed to create card');
  }
}

export async function PATCH(request: Request) {
  try {
    const parsed = CardReviewSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    const next = reviewSrsCard(parsed.data.id, parsed.data.quality);
    if (!next) return NextResponse.json({ error: 'Card not found' }, { status: 404 });

    return jsonOk({ next });
  } catch (err) {
    return jsonServerError(err, 'Failed to review card');
  }
}
