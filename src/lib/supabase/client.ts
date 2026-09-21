import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'
import { getPublicSupabaseEnv } from '@/lib/env'

let browserClient: ReturnType<typeof createBrowserClient<Database>> | undefined;

export function createClient() {
  if (!browserClient) {
    const { url, publishableKey } = getPublicSupabaseEnv();
    browserClient = createBrowserClient<Database>(url, publishableKey);
  }

  return browserClient;
}
