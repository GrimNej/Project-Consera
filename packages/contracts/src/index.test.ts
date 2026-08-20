import { describe, expect, it } from "vitest";

import {
  askRequestSchema,
  createProjectRequestSchema,
  deleteProjectRequestSchema,
  manualIngestionRequestSchema,
  projectProfileSchema,
  signalSchema,
  verdictSchema,
} from "./index";

describe("browser boundary contracts", () => {
  it("rejects an oversized project document before it reaches Snowflake", () => {
    const result = createProjectRequestSchema.safeParse({
      alertsEnabled: true,
      idempotencyKey: crypto.randomUUID(),
      name: "Northstar",
      readmeText: "a".repeat(200_001),
    });

    expect(result.success).toBe(false);
  });

  it("requires an exact bounded confirmation and a project version for deletion", () => {
    expect(
      deleteProjectRequestSchema.safeParse({
        confirmationName: "Northstar",
        expectedProjectVersion: 3,
        idempotencyKey: crypto.randomUUID(),
      }).success,
    ).toBe(true);
    expect(
      deleteProjectRequestSchema.safeParse({
        confirmationName: "N",
        expectedProjectVersion: 0,
        idempotencyKey: "not-a-key",
      }).success,
    ).toBe(false);
  });

  it("requires a bounded project scope for natural-language questions", () => {
    expect(
      askRequestSchema.safeParse({
        idempotencyKey: crypto.randomUUID(),
        projectIds: [],
        question: "What changed?",
      }).success,
    ).toBe(false);
  });

  it("rejects incomplete profile and verdict objects", () => {
    expect(projectProfileSchema.safeParse({ projectId: crypto.randomUUID() }).success).toBe(false);
    expect(verdictSchema.safeParse({ id: crypto.randomUUID() }).success).toBe(false);
  });

  it("accepts Snowflake ISO timestamps with explicit UTC offsets", () => {
    expect(
      signalSchema.safeParse({
        deepAnalysisCount: 0,
        discoveredAt: "2026-07-27T06:18:56.784+00:00",
        discussionUrl: "https://news.ycombinator.com/item?id=1",
        id: "signal-1",
        points: 1,
        sourceUrl: null,
        state: "INGESTED",
        title: "A bounded signal",
        topic: "technology",
      }).success,
    ).toBe(true);
  });

  it("accepts only a bounded dependency-focused manual scan", () => {
    expect(
      manualIngestionRequestSchema.safeParse({
        dependency: "Snowflake Cortex",
        idempotencyKey: crypto.randomUUID(),
        projectId: crypto.randomUUID(),
      }).success,
    ).toBe(true);
    expect(
      manualIngestionRequestSchema.safeParse({
        dependency: "Snowflake; curl untrusted.example",
        idempotencyKey: crypto.randomUUID(),
        projectId: crypto.randomUUID(),
      }).success,
    ).toBe(false);
  });
});
