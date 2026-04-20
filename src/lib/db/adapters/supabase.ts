/**
 * Supabase adapter stub — implement this to swap from local IndexedDB to Supabase.
 *
 * Steps to activate:
 * 1. npm install @supabase/supabase-js
 * 2. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local
 * 3. Implement each method below to call Supabase instead of Dexie
 * 4. In src/lib/db/index.ts, change `createLocalAdapter()` to `createSupabaseAdapter()`
 * 5. Nothing in the UI changes — it all goes through the same DbAdapter interface
 */

import type { DbAdapter } from "./types";

export function createSupabaseAdapter(): DbAdapter {
  // const supabase = createClient(
  //   process.env.NEXT_PUBLIC_SUPABASE_URL!,
  //   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  // );

  throw new Error("Supabase adapter not implemented yet. Use the localFile adapter.");
}
