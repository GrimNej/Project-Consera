import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { conseraApi, ConseraApiError } from "./api";

const projectId = "8b888d19-f983-573a-a452-3f3572a97667";

beforeEach(() => {
  vi.stubGlobal("sessionStorage", {
    getItem: vi.fn(() => "csrf-token"),
    removeItem: vi.fn(),
    setItem: vi.fn(),
  });
  vi.stubGlobal("window", {
    clearTimeout,
    location: { assign: vi.fn(), pathname: "/console" },
    setTimeout,
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Ask Consera API reliability", () => {
  it("preserves the supplied idempotency key and exposes retryable server errors", async () => {
    const idempotencyKey = crypto.randomUUID();
    const requestId = crypto.randomUUID();
    const fetchMock = vi.fn((_input: RequestInfo | URL, _init?: RequestInit) =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            error: {
              code: "SNOWFLAKE_STATEMENT_PENDING",
              message: "Snowflake is still processing or temporarily unavailable.",
              requestId,
              retryable: true,
            },
          }),
          { headers: { "content-type": "application/json" }, status: 503 },
        ),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const failure = await conseraApi
      .ask([projectId], "Which provider change matters today?", idempotencyKey)
      .catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(ConseraApiError);
    expect(failure).toMatchObject({
      code: "SNOWFLAKE_STATEMENT_PENDING",
      requestId,
      retryable: true,
    });
    const request = fetchMock.mock.calls[0];
    const options = request?.[1];
    expect(typeof options?.body).toBe("string");
    if (typeof options?.body !== "string") throw new Error("ASK_BODY_MISSING");
    expect(JSON.parse(options.body)).toMatchObject({ idempotencyKey });
  });
});
