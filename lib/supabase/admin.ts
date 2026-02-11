import { createClient } from "@supabase/supabase-js";

import { env, hasServiceRole } from "@/lib/env";

export const createSupabaseAdminClient = () => {
  if (!hasServiceRole) {
    return null;
  }

  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};
