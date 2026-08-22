import { workspaceSchema, type Workspace } from "@consera/contracts";

const WORKSPACE_STORAGE_KEY = "consera:last-verified-workspace:v1";

type ReadableStorage = Pick<Storage, "getItem">;
type WritableStorage = Pick<Storage, "setItem">;

export function readVerifiedWorkspace(storage: ReadableStorage): Workspace | null {
  try {
    const raw = storage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = workspaceSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function storeVerifiedWorkspace(storage: WritableStorage, workspace: Workspace): void {
  try {
    storage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
  } catch {
    // Browser storage is an optional continuity aid. Snowflake remains authoritative.
  }
}

export function reconcileWorkspace(current: Workspace | null, incoming: Workspace): Workspace {
  if (!current || !incoming.sync.stale) return incoming;

  // A retained edge or deployment snapshot must never visually roll an already verified
  // project version backward. Keep the newest browser-known domain data while exposing the
  // stale sync marker honestly so the operator can retry the live read.
  return {
    ...current,
    sync: incoming.sync,
  };
}
