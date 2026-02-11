import type { User } from "@supabase/supabase-js";

type AuthResult =
  | { ok: true; user: User }
  | { ok: false; error: "missing_session" | "invalid_session" };

import { createSupabaseServerClient } from "@/lib/supabase/ssr-server";

export const getAuthenticatedUser = async (): Promise<AuthResult> => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return { ok: false, error: "missing_session" };
  }

  return { ok: true, user: data.user };
};
