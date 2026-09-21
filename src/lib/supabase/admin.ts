import 'server-only'

import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import { getSupabaseAdminEnv } from '@/lib/env'

export const getAdminClient = () => {
  const { url, serviceRoleKey } = getSupabaseAdminEnv();

  return createClient<Database>(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
