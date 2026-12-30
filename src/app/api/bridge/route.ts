import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { BridgeCreateSchema } from '@/lib/schemas';
import { requireAuthenticatedUser } from '@/lib/supabase/server';
import { createBridgeEntry, listBridgeEntries } from '@/services/bridge.service';

export async function GET() {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    return jsonOk({ entries: await listBridgeEntries(supabase, user.id) });
  } catch (err) {
    return jsonServerError(err, 'Failed to load bridge entries');
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const parsed = BridgeCreateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    return jsonOk({ id: await createBridgeEntry(supabase, user.id, parsed.data) }, 201);
  } catch (err) {
    return jsonServerError(err, 'Failed to save bridge entry');
  }
}
