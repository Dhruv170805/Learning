import { jsonOk, jsonServerError } from '@/lib/http';
import { getDailyQuote } from '@/services/quote.service';

export async function GET() {
  try {
    const quote = await getDailyQuote();
    return jsonOk(quote);
  } catch (err) {
    return jsonServerError(err, 'Failed to load daily quote');
  }
}
