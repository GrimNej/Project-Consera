import { describe, expect, it } from "vitest";

import { projectEmblemCount, projectEmblemIndex } from "./project-emblem-assignment";

describe("project emblem assignment", () => {
  it("offers the full thirty-emblem collection", () => {
    expect(projectEmblemCount).toBe(30);
  });

  it("keeps an emblem stable for the same project", () => {
    expect(projectEmblemIndex("project-42")).toBe(projectEmblemIndex("project-42"));
  });

  it("always returns a valid emblem index", () => {
    for (const seed of ["", "consera", "project-1", "AI Change Observatory", "日本語"]) {
      expect(projectEmblemIndex(seed)).toBeGreaterThanOrEqual(0);
      expect(projectEmblemIndex(seed)).toBeLessThan(projectEmblemCount);
    }
  });
});
