import { jsonOk, jsonServerError, jsonValidationError } from '@/lib/http';
import { BridgeCreateSchema } from '@/lib/schemas';
import { createBridgeEntry, listBridgeEntries } from '@/services/bridge.service';

export async function GET() {
  try {
    return jsonOk({ entries: listBridgeEntries() });
  } catch (err) {
    return jsonServerError(err, 'Failed to load bridge entries');
  }
}

export async function POST(request: Request) {
  try {
    const parsed = BridgeCreateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    return jsonOk({ id: createBridgeEntry(parsed.data) }, 201);
  } catch (err) {
    return jsonServerError(err, 'Failed to save bridge entry');
  }
}
