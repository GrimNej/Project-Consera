import {
  askResponseSchema,
  deleteProjectResponseSchema,
  dossierActionSchema,
  manualIngestionResponseSchema,
  projectProfileDraftSchema,
  projectSchema,
  workspaceSchema,
  type AskResponse,
  type DossierAction,
  type DossierActionType,
  type DeleteProjectResponse,
  type Project,
  type ProjectProfile,
  type ProjectProfileDraft,
  type Workspace,
} from "@consera/contracts";
import {
  fixtureAlerts,
  fixtureActions,
  fixtureAskResponse,
  fixtureDashboard,
  fixtureSignals,
} from "@consera/fixture-data";
import { z } from "zod";

const fixtureMode = process.env.NEXT_PUBLIC_CONSERA_FIXTURE_MODE === "true";
const fixtureProjectNames = new Map<string, string>();
const fixtureProjectDocuments = new Map<string, string>();
const csrfKey = "consera-csrf";

const sessionDataSchema = z.object({
  authenticated: z.boolean(),
  csrfToken: z.string().optional(),
  expiresAt: z.string().datetime().optional(),
});

export class ConseraApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly requestId?: string,
    readonly retryable = false,
  ) {
    super(message);
  }
}

function envelopeSchema<T>(data: z.ZodType<T>) {
  return z.object({
    data,
    ok: z.literal(true),
    requestId: z.string(),
  });
}

async function readJson(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    throw new ConseraApiError("INVALID_RESPONSE", "Consera received an invalid response.");
  }
  try {
    return await response.json();
  } catch {
    throw new ConseraApiError("INVALID_RESPONSE", "Consera received an invalid response.");
  }
}

async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: Omit<RequestInit, "body"> & {
    body?: unknown;
    timeoutMs?: number;
    transportRetryable?: boolean;
  },
): Promise<T> {
  const {
    body: requestBody,
    timeoutMs = 30_000,
    transportRetryable = false,
    ...requestOptions
  } = init ?? {};
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (requestBody !== undefined) headers.set("Content-Type", "application/json");
  if (init?.method && !["GET", "HEAD"].includes(init.method)) {
    const csrf = sessionStorage.getItem(csrfKey);
    if (csrf) headers.set("x-consera-csrf", csrf);
  }
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetch(path, {
      ...requestOptions,
      ...(requestBody === undefined ? {} : { body: JSON.stringify(requestBody) }),
      credentials: "same-origin",
      headers,
      signal: controller.signal,
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "AbortError";
    throw new ConseraApiError(
      timedOut ? "REQUEST_TIMEOUT" : "NETWORK_UNAVAILABLE",
      timedOut
        ? "Snowflake is taking longer than expected. The question can be retried safely."
        : "Consera could not reach the intelligence service.",
      undefined,
      transportRetryable,
    );
  } finally {
    window.clearTimeout(timeout);
  }
  const parsed = await readJson(response);
  if (!response.ok) {
    const error = z
      .object({
        error: z.object({
          code: z.string(),
          message: z.string(),
          requestId: z.string().optional(),
          retryable: z.boolean().optional(),
        }),
      })
      .safeParse(parsed);
    const code = error.success ? error.data.error.code : "REQUEST_FAILED";
    if (code === "SESSION_REQUIRED" && typeof window !== "undefined") {
      const next = window.location.pathname.startsWith("/console") ? "/console" : "/";
      window.location.assign(`/access?next=${encodeURIComponent(next)}`);
    }
    throw new ConseraApiError(
      code,
      error.success ? error.data.error.message : "The request could not be completed.",
      error.success ? error.data.error.requestId : undefined,
      error.success ? (error.data.error.retryable ?? false) : false,
    );
  }
  const result = envelopeSchema(schema).safeParse(parsed);
  if (!result.success) {
    throw new ConseraApiError("INVALID_RESPONSE", "Consera received an invalid response.");
  }
  return result.data.data;
}

export type WorkspaceData = Workspace;

export const conseraApi = {
  unlockAccess: async (passcode: string): Promise<z.infer<typeof sessionDataSchema>> => {
    if (fixtureMode) {
      await Promise.resolve();
      return { authenticated: true };
    }
    const result = await request("/api/v1/auth/unlock", sessionDataSchema, {
      body: { passcode },
      method: "POST",
    });
    if (result.csrfToken) sessionStorage.setItem(csrfKey, result.csrfToken);
    return result;
  },
  ask: async (
    projectIds: string[],
    question: string,
    idempotencyKey = crypto.randomUUID(),
  ): Promise<AskResponse> => {
    if (fixtureMode) {
      await new Promise((resolve) => window.setTimeout(resolve, 180));
      return fixtureAskResponse;
    }
    return request("/api/v1/ask", askResponseSchema, {
      body: {
        idempotencyKey,
        projectIds,
        question,
      },
      method: "POST",
      timeoutMs: 55_000,
      transportRetryable: true,
    });
  },
  createDossierAction: async (
    verdictId: string,
    actionType: DossierActionType,
  ): Promise<DossierAction> => {
    if (fixtureMode) {
      await Promise.resolve();
      const template = fixtureActions[0];
      const actionDetails = {
        BACKLOG_TICKET: {
          dueAt: null,
          state: "OPEN" as const,
          target: null,
          title: "Evaluate the lower-cost model tier",
        },
        DEPENDENCY_AT_RISK: {
          dueAt: null,
          state: "AT_RISK" as const,
          target: "Snowflake",
          title: "Review dependency exposure: Snowflake",
        },
        VENDOR_REVIEW: {
          dueAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
          state: "SCHEDULED" as const,
          target: "Anthropic",
          title: "Vendor review: Anthropic",
        },
      }[actionType];
      return dossierActionSchema.parse({
        ...template,
        ...actionDetails,
        createdAt: new Date().toISOString(),
        id: crypto.randomUUID(),
        type: actionType,
        verdictId,
      });
    }
    return request(
      `/api/v1/verdicts/${encodeURIComponent(verdictId)}/actions`,
      dossierActionSchema,
      {
        body: { actionType, idempotencyKey: crypto.randomUUID() },
        method: "POST",
      },
    );
  },
  createProject: async (input: {
    alertsEnabled: boolean;
    name: string;
    readmeText: string;
  }): Promise<Project> => {
    if (fixtureMode) {
      await Promise.resolve();
      const now = new Date().toISOString();
      const projectId = crypto.randomUUID();
      fixtureProjectNames.set(projectId, input.name);
      fixtureProjectDocuments.set(projectId, input.readmeText);
      return projectSchema.parse({
        activeProfile: null,
        alertsEnabled: input.alertsEnabled,
        createdAt: now,
        id: projectId,
        name: input.name,
        profileState: "REVIEW",
        updatedAt: now,
        version: 2,
      });
    }
    return request("/api/v1/projects", projectSchema, {
      body: {
        ...input,
        idempotencyKey: crypto.randomUUID(),
      },
      method: "POST",
    });
  },
  deleteProject: async (
    projectId: string,
    confirmationName: string,
    expectedProjectVersion: number,
  ): Promise<DeleteProjectResponse> => {
    if (fixtureMode) {
      await new Promise((resolve) => window.setTimeout(resolve, 180));
      fixtureProjectNames.delete(projectId);
      fixtureProjectDocuments.delete(projectId);
      return deleteProjectResponseSchema.parse({
        counts: {
          actions: fixtureActions.filter((action) => action.projectId === projectId).length,
          alerts: fixtureAlerts.filter((alert) => alert.projectId === projectId).length,
          documents: 1,
          evidence: 0,
          jobs: 0,
          profiles: 1,
          verdicts: fixtureDashboard.topVerdicts.filter(
            (verdict) => verdict.projectId === projectId,
          ).length,
        },
        deletedAt: new Date().toISOString(),
        projectId,
      });
    }
    return request(
      `/api/v1/projects/${encodeURIComponent(projectId)}`,
      deleteProjectResponseSchema,
      {
        body: {
          confirmationName,
          expectedProjectVersion,
          idempotencyKey: crypto.randomUUID(),
        },
        method: "DELETE",
      },
    );
  },
  getSession: async (): Promise<z.infer<typeof sessionDataSchema>> => {
    if (fixtureMode) return { authenticated: true };
    const result = await request("/api/v1/session", sessionDataSchema);
    if (result.csrfToken) sessionStorage.setItem(csrfKey, result.csrfToken);
    return result;
  },
  logout: async (): Promise<void> => {
    if (fixtureMode) return;
    await request("/api/v1/auth/logout", z.object({ authenticated: z.literal(false) }), {
      body: {},
      method: "POST",
    });
    sessionStorage.removeItem(csrfKey);
  },
  getProfileDraft: async (projectId: string): Promise<ProjectProfileDraft> => {
    if (fixtureMode) {
      await Promise.resolve();
      const fixtureDocument = fixtureProjectDocuments.get(projectId);
      if (fixtureDocument) {
        const projectName = fixtureProjectNames.get(projectId) ?? "New project";
        return projectProfileDraftSchema.parse({
          evidence: {
            excerpt: fixtureDocument.slice(0, 600),
            id: `fixture-project-evidence-${projectId}`,
            label: "Uploaded project brief",
            publishedAt: new Date().toISOString(),
            sourceKind: "PROJECT",
            sourceUrl: null,
          },
          profile: {
            capabilities: [
              "Compare hosted AI models with repeatable evaluations",
              "Keep provider recommendations behind human review",
            ],
            completeness: 0.89,
            constraints: [
              "Protect private prompts and credentials",
              "Respect the monthly model budget",
            ],
            dependencies: ["Snowflake", "Hosted language-model APIs", "GitHub Actions"],
            differentiators: ["Evidence-backed provider recommendations"],
            monitoredTopics: ["AI model releases", "model pricing", "provider reliability"],
            projectId,
            providers: ["OpenAI", "Anthropic", "Google"],
            summary: `${projectName} helps engineering teams evaluate AI model providers before making a production change.`,
            targetUsers: ["Engineering leads", "Product teams evaluating AI providers"],
            version: 1,
          },
          projectVersion: 2,
        });
      }
      return projectProfileDraftSchema.parse({
        evidence: {
          excerpt:
            "Ledgerlane watches payment and ledger infrastructure changes, with an emphasis on provider reliability, compliance constraints, and migration risk.",
          id: "fixture-project-evidence",
          label: "Reviewed project README",
          publishedAt: new Date().toISOString(),
          sourceKind: "PROJECT",
          sourceUrl: null,
        },
        profile: {
          capabilities: ["Payment event reconciliation", "Ledger integrity monitoring"],
          completeness: 0.84,
          constraints: ["Changes require human approval"],
          dependencies: ["PostgreSQL", "Stripe"],
          differentiators: ["Evidence-backed reconciliation"],
          monitoredTopics: ["payment infrastructure", "ledger databases", "Stripe"],
          projectId,
          providers: ["Stripe"],
          summary:
            "A financial operations product that detects reconciliation gaps and protects ledger integrity.",
          targetUsers: ["Finance and platform operations teams"],
          version: 1,
        },
        projectVersion: 2,
      });
    }
    return request(
      `/api/v1/projects/${encodeURIComponent(projectId)}/profile-draft`,
      projectProfileDraftSchema,
    );
  },
  activateProfile: async (
    projectId: string,
    profile: ProjectProfile,
    expectedProjectVersion: number,
  ): Promise<Project> => {
    if (fixtureMode) {
      await Promise.resolve();
      return projectSchema.parse({
        activeProfile: { ...profile, version: profile.version + 1 },
        alertsEnabled: true,
        createdAt: new Date(Date.now() - 86_400_000).toISOString(),
        id: projectId,
        name: fixtureProjectNames.get(projectId) ?? "Reviewed project",
        profileState: "ACTIVE",
        updatedAt: new Date().toISOString(),
        version: expectedProjectVersion + 1,
      });
    }
    return request(`/api/v1/projects/${encodeURIComponent(projectId)}/activate`, projectSchema, {
      body: {
        expectedProjectVersion,
        idempotencyKey: crypto.randomUUID(),
        profile,
      },
      method: "POST",
    });
  },
  getWorkspace: async (forceLive = false): Promise<WorkspaceData> => {
    if (fixtureMode) {
      await Promise.resolve();
      return {
        actions: fixtureActions,
        alerts: fixtureAlerts,
        dashboard: fixtureDashboard,
        signals: fixtureSignals,
        sync: {
          mode: "LIVE",
          stale: false,
          synchronizedAt: new Date().toISOString(),
        },
        verdicts: fixtureDashboard.topVerdicts,
      };
    }
    return request(`/api/v1/workspace${forceLive ? "?refresh=1" : ""}`, workspaceSchema, {
      timeoutMs: forceLive ? 90_000 : 75_000,
      transportRetryable: true,
    });
  },
  runIngestion: async (
    projectId: string,
    dependency: string,
  ): Promise<z.infer<typeof manualIngestionResponseSchema>> => {
    if (fixtureMode) {
      await Promise.resolve();
      return { dependency, projectId, runId: crypto.randomUUID(), state: "QUEUED" };
    }
    return request("/api/v1/ingestion/run", manualIngestionResponseSchema, {
      body: { dependency, idempotencyKey: crypto.randomUUID(), projectId },
      method: "POST",
    });
  },
};
