import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database.types";
import { getSupabaseConfig } from "./config";

export function createBrowserSupabaseClient() {
  const config = getSupabaseConfig();
  if (!config) {
    return null;
  }

  return createBrowserClient<Database>(config.url, config.anonKey);
}
