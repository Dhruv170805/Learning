import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { jsonOk, jsonServerError, jsonUnauthorized, jsonValidationError } from '@/lib/http';
import { requireAuthenticatedUser } from '@/lib/supabase/server';

const DeleteAccountSchema = z.object({
  confirm: z.literal('DELETE'),
});

const USER_TABLES = [
  'speaking_sessions',
  'bridge_entries',
  'srs_cards',
  'journal_entries',
  'daily_logs',
  'app_state',
] as const;

export async function POST(request: Request) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    if (!user) return jsonUnauthorized();

    const parsed = DeleteAccountSchema.safeParse(await request.json());
    if (!parsed.success) return jsonValidationError(parsed.error);

    // Delete all user-owned data across every table
    await Promise.all(
      USER_TABLES.map((table) =>
        supabase.from(table).delete().eq('user_id', user.id)
      )
    );

    // Delete the auth.users record when service role key is configured on the server
    let authDeleted = false;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (url && serviceRoleKey) {
      const admin = createClient(url, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { error } = await admin.auth.admin.deleteUser(user.id);
      if (!error) authDeleted = true;
    }

    await supabase.auth.signOut();
    return jsonOk({ ok: true, authDeleted });
  } catch (err) {
    return jsonServerError(err, 'Failed to delete account');
  }
}
