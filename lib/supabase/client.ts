import { createClient } from '@supabase/supabase-js';

import { env } from '@/lib/env';
import type { Database } from '@/types/database';

export const supabaseClient = createClient<Database>(
  env.supabaseUrl,
  env.supabaseAnonKey,
);
