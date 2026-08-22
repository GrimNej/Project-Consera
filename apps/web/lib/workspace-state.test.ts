import {
  fixtureActions,
  fixtureAlerts,
  fixtureDashboard,
  fixtureSignals,
} from "@consera/fixture-data";
import { describe, expect, it, vi } from "vitest";

import {
  readVerifiedWorkspace,
  reconcileWorkspace,
  storeVerifiedWorkspace,
} from "./workspace-state";

function workspace(stale: boolean, projectVersion: number) {
  return {
    actions: fixtureActions,
    alerts: fixtureAlerts,
    dashboard: {
      ...fixtureDashboard,
      projects: fixtureDashboard.projects.map((project, index) =>
        index === 0 ? { ...project, version: projectVersion } : project,
      ),
    },
    signals: fixtureSignals,
    sync: {
      mode: stale ? ("DEPLOYED_SNAPSHOT" as const) : ("LIVE" as const),
      stale,
      synchronizedAt: stale ? "2026-08-22T04:00:00.000Z" : "2026-08-22T05:00:00.000Z",
    },
    verdicts: fixtureDashboard.topVerdicts,
  };
}

describe("verified workspace continuity", () => {
  it("does not replace a newer project version with stale fallback data", () => {
    const current = workspace(false, 3);
    const incoming = workspace(true, 2);
    const result = reconcileWorkspace(current, incoming);

    expect(result.dashboard.projects[0]?.version).toBe(3);
    expect(result.sync).toEqual(incoming.sync);
  });

  it("accepts a live authoritative workspace in full", () => {
    const result = reconcileWorkspace(workspace(false, 2), workspace(false, 3));
    expect(result.dashboard.projects[0]?.version).toBe(3);
    expect(result.sync.stale).toBe(false);
  });

  it("persists the already reconciled workspace across a page reload", () => {
    let stored: string | null = null;
    const storage = {
      getItem: vi.fn(() => stored),
      setItem: vi.fn((_key: string, value: string) => {
        stored = value;
      }),
    };

    storeVerifiedWorkspace(storage, workspace(false, 3));
    expect(readVerifiedWorkspace(storage)?.dashboard.projects[0]?.version).toBe(3);

    storeVerifiedWorkspace(storage, reconcileWorkspace(workspace(false, 3), workspace(true, 2)));
    expect(readVerifiedWorkspace(storage)?.dashboard.projects[0]?.version).toBe(3);
  });
});
