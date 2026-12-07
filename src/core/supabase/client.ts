import { createClient } from '@supabase/supabase-js'
import { env } from '@/core/config/env'
import type { Database } from './types.generated'

export const supabase = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})
