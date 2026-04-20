import { createLocalAdapter } from "./adapters/localFile";
import type { DbAdapter } from "./adapters/types";

/* Swap to createSupabaseAdapter() here when ready — nothing else changes */
let _adapter: DbAdapter | null = null;

export function getDb(): DbAdapter {
  if (!_adapter) _adapter = createLocalAdapter();
  return _adapter;
}

/* Named export for convenience in hooks */
export { type DbAdapter };
export * from "./types";
export * from "./schema";
