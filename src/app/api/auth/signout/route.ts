import { jsonOk, jsonServerError } from '@/lib/http';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
    return jsonOk({ ok: true });
  } catch (err) {
    return jsonServerError(err, 'Failed to sign out');
  }
}
