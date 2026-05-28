import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

export const getAdminClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!url || !key) {
    if (process.env.NODE_ENV === 'production') {
       throw new Error('Supabase admin credentials missing');
    }
    // During build, return a proxy or dummy to avoid crashing if absolutely necessary
    // but usually throwing here is fine if it's only called in server-side logic
  }

  return createClient<Database>(url!, key!);
}
