"use client";

import type { Alert, AskResponse, Dashboard, Project, Signal, Verdict } from "@consera/contracts";
import {
  Activity,
  ArrowRight,
  Bell,
  BellOff,
  BookOpen,
  BrainCircuit,
  Check,
  ChevronRight,
  CircleAlert,
  Clock3,
  ExternalLink,
  FileCheck2,
  Gauge,
  Layers3,
  MailCheck,
  MessageSquareText,
  Plus,
  Radar,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";

import { ConseraApiError } from "../../lib/api";
import {
  formatDateTime,
  formatImpactType,
  formatPercent,
  formatSuppressionReason,
} from "../../lib/format";
import { FeatureHelp, TutorialCard, WorkflowRail } from "./guidance";
import { ProjectEmblem } from "./project-emblem";

export function OverviewSurface({
  dashboard,
  onOpenIntelligence,
}: Readonly<{ dashboard: Dashboard; onOpenIntelligence: () => void }>) {
  const signalEfficiency =
    dashboard.signalsReviewed === 0
      ? 0
      : Math.round((dashboard.suppressed / dashboard.signalsReviewed) * 100);
  const availableCredits = dashboard.credits.totalEnvelope - dashboard.credits.consumed;
  const analysisWithoutAlert = Math.max(0, dashboard.analyzedDeeply - dashboard.alertsSent);
  const alertShare =
    dashboard.analyzedDeeply === 0
      ? 0
      : Math.round((dashboard.alertsSent / dashboard.analyzedDeeply) * 100);
  const funnelStages = [
    { label: "Signals reviewed", value: dashboard.signalsReviewed },
    { label: "Deep analysis", value: dashboard.analyzedDeeply },
    { label: "Published verdicts", value: dashboard.topVerdicts.length },
    { label: "Alerts sent", value: dashboard.alertsSent },
  ];

  return (
    <section className="surface" aria-labelledby="overview-title">
      <header className="surface-heading split-heading">
        <div>
          <p className="eyebrow">Attention, protected</p>
          <h1 id="overview-title">
            One consequence.
            <br />
            <em>Not another feed.</em>
          </h1>
          <p>
            Consera reviewed {dashboard.signalsReviewed} technology signals, dismissed{" "}
            {dashboard.suppressed} quietly, and interrupted you only when a project-specific action
            was justified.
          </p>
        </div>
        <div className="health-card">
          <span className="health-pulse" />
          <div>
            <small>System state</small>
            <b>
              {dashboard.health === "HEALTHY" ? "All intelligence paths healthy" : dashboard.health}
            </b>
          </div>
          <ShieldCheck aria-hidden="true" size={22} />
        </div>
      </header>

      <WorkflowRail area="overview" />

      <div className="metric-strip">
        <article>
          <Radar aria-hidden="true" size={20} />
          <span>Signals reviewed</span>
          <b>{dashboard.signalsReviewed}</b>
          <small>Latest 24 hours</small>
        </article>
        <article>
          <BellOff aria-hidden="true" size={20} />
          <span>Dismissed quietly</span>
          <b>{dashboard.suppressed}</b>
          <small>{signalEfficiency}% filtration rate</small>
        </article>
        <article>
          <BrainCircuit aria-hidden="true" size={20} />
          <span>Analyzed deeply</span>
          <b>{dashboard.analyzedDeeply}</b>
          <small>Only plausible relevance</small>
        </article>
        <article className="is-accent">
          <Bell aria-hidden="true" size={20} />
          <span>Worth interruption</span>
          <b>{dashboard.alertsSent}</b>
          <small>Evidence threshold passed</small>
        </article>
      </div>

      <div className="overview-visual-board">
        <article className="panel budget-panel">
          <header className="panel-header">
            <div>
              <span>Responsible intelligence</span>
              <div className="panel-title-with-help">
                <h2>Daily AI budget</h2>
                <FeatureHelp
                  body="Consera spends Cortex credits only after deterministic gates find plausible project relevance. The reserve prevents one noisy run from consuming the day."
                  label="Daily AI budget"
                />
              </div>
            </div>
            <Gauge aria-hidden="true" size={21} />
          </header>
          <div className="budget-gauge">
            <svg aria-hidden="true" viewBox="0 0 180 100">
              <path d="M18 89A72 72 0 0 1 162 89" />
              <path
                className="budget-gauge__value"
                d="M18 89A72 72 0 0 1 162 89"
                pathLength="100"
                style={{
                  strokeDasharray: `${Math.round((dashboard.credits.consumed / dashboard.credits.totalEnvelope) * 100)} 100`,
                }}
              />
            </svg>
            <div>
              <b>{availableCredits.toFixed(1)}</b>
              <span>AI credits available today</span>
            </div>
          </div>
          <dl className="compact-data">
            <div>
              <dt>Protected daily reserve</dt>
              <dd>{dashboard.credits.reserve.toFixed(1)} credits</dd>
            </div>
            <div>
              <dt>AI calls avoided</dt>
              <dd>{dashboard.suppressed}</dd>
            </div>
          </dl>
        </article>

        <article className="panel signal-funnel-panel">
          <header className="panel-header">
            <div>
              <span>Attention funnel</span>
              <h2>Where the noise disappeared</h2>
            </div>
            <Radar aria-hidden="true" size={21} />
          </header>
          <div className="signal-funnel">
            {funnelStages.map((stage, index) => {
              const share =
                dashboard.signalsReviewed === 0
                  ? 0
                  : Math.round((stage.value / dashboard.signalsReviewed) * 100);
              return (
                <div key={stage.label}>
                  <span>
                    <i>{String(index + 1).padStart(2, "0")}</i>
                    <b>{stage.label}</b>
                    <strong>{stage.value}</strong>
                  </span>
                  <div>
                    <i style={{ width: `${Math.max(stage.value > 0 ? 3 : 0, share)}%` }} />
                  </div>
                </div>
              );
            })}
            <p>
              <ShieldCheck aria-hidden="true" size={17} />
              {dashboard.suppressed} signals were filtered before Cortex could spend AI credits.
            </p>
          </div>
        </article>

        <article className="panel outcome-panel">
          <header className="panel-header">
            <div>
              <span>Analysis outcome</span>
              <h2>Interruption discipline</h2>
            </div>
            <BellOff aria-hidden="true" size={21} />
          </header>
          <div className="outcome-visual">
            <svg aria-hidden="true" viewBox="0 0 120 120">
              <circle cx="60" cy="60" pathLength="100" r="47" />
              <circle
                className="outcome-visual__value"
                cx="60"
                cy="60"
                pathLength="100"
                r="47"
                style={{ strokeDasharray: `${alertShare} 100` }}
              />
            </svg>
            <div>
              <b>{dashboard.alertsSent}</b>
              <span>earned alerts</span>
            </div>
            <dl>
              <div>
                <dt>Deep analyses</dt>
                <dd>{dashboard.analyzedDeeply}</dd>
              </div>
              <div>
                <dt>Stayed quiet</dt>
                <dd>{analysisWithoutAlert}</dd>
              </div>
              <div>
                <dt>Alert share</dt>
                <dd>{alertShare}%</dd>
              </div>
            </dl>
          </div>
        </article>
      </div>

      <article className="panel consequence-feature consequence-feature--wide">
        <header className="panel-header">
          <div>
            <span>Highest current consequence</span>
            <h2>{dashboard.topVerdicts[0]?.projectName ?? "No active consequence"}</h2>
          </div>
          {dashboard.topVerdicts[0] && (
            <span className="impact-pill opportunity">
              {formatImpactType(dashboard.topVerdicts[0].impactType)}
            </span>
          )}
        </header>
        {dashboard.topVerdicts[0] ? (
          <>
            <div className="consequence-body">
              <p>{dashboard.topVerdicts[0].headline}</p>
              <div className="score-pair">
                <div>
                  <span>Opportunity</span>
                  <b>{formatPercent(dashboard.topVerdicts[0].opportunity)}</b>
                </div>
                <div>
                  <span>Confidence</span>
                  <b>{formatPercent(dashboard.topVerdicts[0].confidence)}</b>
                </div>
              </div>
              <blockquote>{dashboard.topVerdicts[0].summary}</blockquote>
            </div>
            <button className="panel-action" onClick={onOpenIntelligence} type="button">
              Open consequence dossier <ArrowRight aria-hidden="true" size={18} />
            </button>
          </>
        ) : (
          <div className="empty-panel">
            <Check aria-hidden="true" size={24} />
            <b>No material consequence is waiting</b>
            <p>Consera will stay quiet until the evidence and impact gates are satisfied.</p>
          </div>
        )}
      </article>

      <article className="panel activity-panel activity-panel--wide">
        <header className="panel-header">
          <div>
            <span>Operational detail</span>
            <h2>Recent pipeline activity</h2>
          </div>
          <Activity aria-hidden="true" size={21} />
        </header>
        <ol>
          {dashboard.activities.map((activity) => (
            <li key={activity.id}>
              <i className={`activity-state ${activity.state.toLowerCase()}`} />
              <div>
                <b>{activity.title}</b>
                <span>{activity.detail}</span>
              </div>
              <time>{formatDateTime(activity.occurredAt)}</time>
            </li>
          ))}
        </ol>
      </article>
    </section>
  );
}

export function ProjectsSurface({
  onCreate,
  onOpenProject,
  projects,
}: Readonly<{
  onCreate: () => void;
  onOpenProject: (project: Project) => void;
  projects: Project[];
}>) {
  return (
    <section className="surface" aria-labelledby="projects-title">
      <header className="surface-heading split-heading compact-heading">
        <div>
          <p className="eyebrow">Reviewed project context</p>
          <h1 id="projects-title">
            Teach Consera
            <br />
            <em>what matters.</em>
          </h1>
          <p>
            Each project receives a versioned profile of capabilities, providers, dependencies,
            constraints, and differentiation before monitoring begins.
          </p>
        </div>
        <button className="button" onClick={onCreate} type="button">
          <Plus aria-hidden="true" size={18} />
          Add project
        </button>
      </header>

      <TutorialCard
        action="Add project"
        body="Start with a short Markdown brief. Consera extracts a draft, then waits for you to confirm the facts before monitoring begins."
        onAction={onCreate}
        title="Create reviewed project context"
      />

      <WorkflowRail area="projects" />

      <div className="projects-grid">
        {projects.map((project) => (
          <article className="project-card" key={project.id}>
            <header>
              <ProjectEmblem label={project.name} seed={project.id} />
              <div>
                <h2>{project.name}</h2>
                <span className={`project-state ${project.profileState.toLowerCase()}`}>
                  {project.profileState === "ACTIVE"
                    ? "Monitoring active"
                    : project.profileState === "EXTRACTING"
                      ? "Profile extracting"
                      : "Profile review ready"}
                </span>
              </div>
              <button
                aria-label={`Open ${project.name}`}
                className="icon-button"
                onClick={() => onOpenProject(project)}
                type="button"
              >
                <ChevronRight aria-hidden="true" size={19} />
              </button>
            </header>
            {project.activeProfile ? (
              <>
                <p>{project.activeProfile.summary}</p>
                <div className="project-facts">
                  <span>
                    <Layers3 aria-hidden="true" size={16} />
                    {project.activeProfile.capabilities.length} capabilities
                  </span>
                  <span>
                    <ShieldCheck aria-hidden="true" size={16} />
                    {formatPercent(project.activeProfile.completeness)} complete
                  </span>
                </div>
                <div className="topic-list">
                  {project.activeProfile.monitoredTopics.slice(0, 4).map((topic) => (
                    <span key={topic}>{topic}</span>
                  ))}
                </div>
                <footer>
                  <span>Profile v{project.activeProfile.version}</span>
                  <span>
                    <i className={project.alertsEnabled ? "is-on" : ""} />
                    Alerts {project.alertsEnabled ? "on" : "off"}
                  </span>
                </footer>
              </>
            ) : (
              <div className="review-ready">
                <FileCheck2 aria-hidden="true" size={24} />
                <div>
                  <b>
                    {project.profileState === "EXTRACTING"
                      ? "Extraction is running"
                      : "Extraction ready for review"}
                  </b>
                  <span>
                    {project.profileState === "EXTRACTING"
                      ? "Open the project to watch the reviewed profile become available."
                      : "Confirm the structured profile before monitoring begins."}
                  </span>
                </div>
                <button
                  className="secondary-button"
                  onClick={() => onOpenProject(project)}
                  type="button"
                >
                  {project.profileState === "EXTRACTING" ? "View progress" : "Review profile"}{" "}
                  <ArrowRight aria-hidden="true" size={16} />
                </button>
              </div>
            )}
          </article>
        ))}
        <button className="project-card project-card--add" onClick={onCreate} type="button">
          <span>
            <Plus aria-hidden="true" size={25} />
          </span>
          <b>Add another project</b>
          <small>Paste or upload a README to create reviewed context.</small>
        </button>
      </div>

      <article className="profile-policy" id="profile-policy">
        <ShieldCheck aria-hidden="true" size={23} />
        <div>
          <b>Profiles are reviewable, versioned, and evidence bound</b>
          <p>
            Project text is treated as untrusted data. Secret screening runs before extraction, and
            no profile can become active without human confirmation.
          </p>
        </div>
        <a href="#profile-policy">
          Evidence policy <ArrowRight aria-hidden="true" size={16} />
        </a>
      </article>
    </section>
  );
}

export function IntelligenceSurface({
  onRun,
  onSelectVerdict,
  projects,
  runState,
  runTarget,
  signals,
  verdicts,
}: Readonly<{
  onRun: (projectId: string, dependency: string) => void;
  onSelectVerdict: (verdict: Verdict) => void;
  projects: Project[];
  runState: "idle" | "running" | "queued" | "failed";
  runTarget: string;
  signals: Signal[];
  verdicts: Verdict[];
}>) {
  const [showSuppressed, setShowSuppressed] = useState(false);
  const activeProjects = useMemo(
    () => projects.filter((project) => project.activeProfile),
    [projects],
  );
  const [projectId, setProjectId] = useState(activeProjects[0]?.id ?? "");
  const selectedProject = activeProjects.find((project) => project.id === projectId);
  const dependencies = selectedProject?.activeProfile?.dependencies ?? [];
  const [dependency, setDependency] = useState(dependencies[0] ?? "");
  const visibleSignals = showSuppressed
    ? signals
    : signals.filter((signal) => signal.state !== "SUPPRESSED");

  return (
    <section className="surface" aria-labelledby="intelligence-title">
      <header className="surface-heading compact-heading">
        <div>
          <p className="eyebrow">Signal filtration and verdicts</p>
          <h1 id="intelligence-title">
            See the consequence,
            <br />
            <em>not the firehose.</em>
          </h1>
          <p>
            Candidate signals are compared against active project profiles. Only plausible,
            evidence-supported impacts reach deep analysis.
          </p>
        </div>
      </header>

      <aside className="manual-run-control" aria-labelledby="focused-scan-title">
        <div className="manual-run-intro">
          <span className="manual-run-icon">
            <Radar aria-hidden="true" size={24} />
          </span>
          <div>
            <small>Focused scan</small>
            <h2 id="focused-scan-title">Check one dependency now</h2>
            <p>
              Choose an active project and dependency. Consera collects fresh Hacker News signals,
              filters noise, and queues only plausible evidence for analysis.
            </p>
          </div>
          <div className="manual-run-help">
            <FeatureHelp
              body="A focused scan checks Hacker News for fresh stories connected to one dependency. It does not bypass evidence or cost gates."
              label="On-demand signal scan"
            />
          </div>
        </div>
        <div className="manual-run-fields">
          <label className="scan-field">
            <span>
              Project
              <small>Sets the project context</small>
            </span>
            <select
              aria-label="Project"
              onChange={(event) => {
                const nextProjectId = event.target.value;
                setProjectId(nextProjectId);
                const nextProject = activeProjects.find((project) => project.id === nextProjectId);
                setDependency(nextProject?.activeProfile?.dependencies[0] ?? "");
              }}
              value={projectId}
            >
              {activeProjects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
          <label className="scan-field">
            <span>
              Dependency to scan
              <small>Narrows the live search</small>
            </span>
            <select
              aria-label="Dependency to scan"
              onChange={(event) => setDependency(event.target.value)}
              value={dependency}
            >
              {dependencies.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button manual-run-action"
            disabled={runState === "running" || runState === "queued" || !dependency || !projectId}
            onClick={() => onRun(projectId, dependency)}
            type="button"
          >
            <RefreshCw
              aria-hidden="true"
              className={runState === "running" || runState === "queued" ? "is-spinning" : ""}
              size={18}
            />
            {runState === "queued"
              ? "Run queued"
              : runState === "running"
                ? "Checking signals"
                : "Check for new signals"}
          </button>
        </div>
        {runState === "queued" && (
          <p className="manual-run-status" role="status">
            The focused scan for {runTarget} is queued. Refresh in a few minutes to see the latest
            decision.
          </p>
        )}
        {runState === "failed" && (
          <p className="manual-run-status is-error" role="alert">
            The check could not be queued. No run was reported as successful.
          </p>
        )}
      </aside>

      <WorkflowRail area="intelligence" />

      <div className="intelligence-grid">
        <article className="panel radar-panel">
          <header className="panel-header">
            <div>
              <span>Signal radar</span>
              <h2>Latest source activity</h2>
            </div>
            <label className="quiet-toggle">
              <input
                checked={showSuppressed}
                onChange={(event) => setShowSuppressed(event.target.checked)}
                type="checkbox"
              />
              <span>Show dismissed</span>
            </label>
          </header>
          <div className="signal-list">
            {visibleSignals.map((signal) => (
              <article key={signal.id}>
                <div className={`signal-icon ${signal.state.toLowerCase()}`}>
                  {signal.state === "SUPPRESSED" ? (
                    <BellOff aria-hidden="true" size={17} />
                  ) : (
                    <Radar aria-hidden="true" size={17} />
                  )}
                </div>
                <div>
                  <div className="signal-meta">
                    <span>{signal.topic}</span>
                    <time>{formatDateTime(signal.discoveredAt)}</time>
                  </div>
                  <h3>{signal.title}</h3>
                  <p>
                    {signal.state === "SUPPRESSED"
                      ? "Dismissed before deep analysis because no active project showed material relevance."
                      : signal.state === "ANALYZED"
                        ? "Deep analysis completed for one active project."
                        : "Plausible relevance found. Evidence selection is in progress."}
                  </p>
                  <div className="signal-links">
                    <a href={signal.discussionUrl} rel="noreferrer" target="_blank">
                      Discussion <ExternalLink aria-hidden="true" size={13} />
                    </a>
                    {signal.sourceUrl && (
                      <a href={signal.sourceUrl} rel="noreferrer" target="_blank">
                        Source <ExternalLink aria-hidden="true" size={13} />
                      </a>
                    )}
                    <span>{signal.points} points</span>
                  </div>
                </div>
                <span className={`state-label ${signal.state.toLowerCase()}`}>
                  {signal.state === "SUPPRESSED" ? "Quietly dismissed" : signal.state.toLowerCase()}
                </span>
              </article>
            ))}
          </div>
        </article>

        <div className="verdict-stack">
          <div className="stack-heading">
            <span>
              Published consequence dossiers
              <FeatureHelp
                body="A dossier is published only when evidence, relevance, materiality, confidence, and actionability all support interruption."
                label="Published consequence dossiers"
              />
            </span>
            <b>{verdicts.length.toString().padStart(2, "0")}</b>
          </div>
          {verdicts.map((verdict) => (
            <button
              className="verdict-card"
              key={verdict.id}
              onClick={() => onSelectVerdict(verdict)}
              type="button"
            >
              <div className="verdict-card__top">
                <span className={`impact-pill ${verdict.impactType.toLowerCase()}`}>
                  {formatImpactType(verdict.impactType)}
                </span>
                <time>{formatDateTime(verdict.publishedAt)}</time>
              </div>
              <span className="verdict-project">{verdict.projectName}</span>
              <h2>{verdict.headline}</h2>
              <p>{verdict.summary}</p>
              <div className="verdict-scores">
                <span>
                  <small>Relevance</small>
                  <b>{formatPercent(verdict.relevance)}</b>
                </span>
                <span>
                  <small>Impact</small>
                  <b>{formatPercent(verdict.impactPeak)}</b>
                </span>
                <span>
                  <small>Confidence</small>
                  <b>{formatPercent(verdict.confidence)}</b>
                </span>
              </div>
              <footer>
                <span>{verdict.evidence.length} evidence records</span>
                <b>
                  Open dossier <ArrowRight aria-hidden="true" size={16} />
                </b>
              </footer>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AlertsSurface({ alerts }: Readonly<{ alerts: Alert[] }>) {
  const [filter, setFilter] = useState<"all" | "sent" | "suppressed">("all");
  const visible = useMemo(
    () =>
      alerts.filter((alert) => {
        if (filter === "all") return true;
        if (filter === "sent") return alert.deliveryState === "SENT";
        return alert.deliveryState === "SUPPRESSED";
      }),
    [alerts, filter],
  );

  return (
    <section className="surface" aria-labelledby="alerts-title">
      <header className="surface-heading compact-heading">
        <p className="eyebrow">Interruption ledger</p>
        <h1 id="alerts-title">
          Every alert justified.
          <br />
          Every silence <em>explained.</em>
        </h1>
        <p>
          Review sent, queued, failed, and suppressed alert decisions. Consera records exactly why a
          signal did or did not earn your attention.
        </p>
      </header>

      <WorkflowRail area="alerts" />

      <div className="alert-summary">
        <article>
          <MailCheck aria-hidden="true" size={20} />
          <div>
            <b>{alerts.filter((alert) => alert.deliveryState === "SENT").length}</b>
            <span>Sent with evidence</span>
          </div>
        </article>
        <article>
          <BellOff aria-hidden="true" size={20} />
          <div>
            <b>{alerts.filter((alert) => alert.deliveryState === "SUPPRESSED").length}</b>
            <span>Suppressed decisions</span>
          </div>
        </article>
        <article>
          <Clock3 aria-hidden="true" size={20} />
          <div>
            <b>72h</b>
            <span>Dedupe window</span>
          </div>
        </article>
        <article>
          <ShieldCheck aria-hidden="true" size={20} />
          <div>
            <b>3/day</b>
            <span>Per-project ceiling</span>
          </div>
        </article>
      </div>

      <article className="panel alert-ledger">
        <header>
          <div>
            <h2>Decision history</h2>
            <span>Delivery and suppression states remain auditable.</span>
          </div>
          <div className="segment-control" aria-label="Alert filter">
            {(["all", "sent", "suppressed"] as const).map((item) => (
              <button
                className={filter === item ? "is-active" : ""}
                key={item}
                onClick={() => setFilter(item)}
                type="button"
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
        </header>
        <div className="alert-table">
          <div className="alert-table__head">
            <span>Decision</span>
            <span>Project and consequence</span>
            <span>State</span>
            <span>Time</span>
          </div>
          {visible.map((alert) => (
            <article className="alert-row" key={alert.id}>
              <span className={`alert-decision ${alert.deliveryState.toLowerCase()}`}>
                {alert.deliveryState === "SENT" ? (
                  <MailCheck aria-hidden="true" size={17} />
                ) : (
                  <BellOff aria-hidden="true" size={17} />
                )}
              </span>
              <span>
                <b>{alert.projectName}</b>
                <small>{alert.verdictHeadline}</small>
              </span>
              <span>
                <b>{alert.deliveryState === "SUPPRESSED" ? "Stayed quiet" : "Email sent"}</b>
                <small>
                  {alert.suppressionReason
                    ? formatSuppressionReason(alert.suppressionReason)
                    : formatImpactType(alert.verdictType)}
                </small>
              </span>
              <time>{formatDateTime(alert.createdAt)}</time>
            </article>
          ))}
        </div>
      </article>
    </section>
  );
}

const suggestedQuestions = [
  "What should I investigate today?",
  "What protects this project from replacement pressure?",
  "Which provider changes could lower our costs?",
] as const;

type AskTurn = Readonly<{
  answer: AskResponse | undefined;
  error:
    | Readonly<{
        message: string;
        requestId: string | undefined;
        retryable: boolean;
      }>
    | undefined;
  id: string;
  idempotencyKey: string;
  parentId: string | null;
  projectIds: string[];
  question: string;
  sentQuestion: string;
  state: "complete" | "failed" | "pending";
}>;

type AskStage = Readonly<{
  detail: string;
  label: string;
}>;

const connectingStage: AskStage = {
  detail: "Opening the fixed Snowflake intelligence path.",
  label: "Connecting to Snowflake",
};

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function scopedFollowUp(parent: AskTurn, question: string): string {
  const prefix = "Follow-up to this cited answer: ";
  const suffix = `\nQuestion: ${question}`;
  const available = Math.max(0, 1_000 - prefix.length - suffix.length);
  const context = parent.answer?.answer.replace(/\s+/gu, " ").slice(0, available) ?? "";
  return `${prefix}${context}${suffix}`;
}

function AskTurnCard({
  activeStage,
  children,
  depth,
  feedback,
  onFeedback,
  onFollowUp,
  onRetry,
  running,
  turn,
}: Readonly<{
  activeStage: AskStage;
  children: React.ReactNode;
  depth: number;
  feedback: "missing" | "useful" | null;
  onFeedback: (value: "missing" | "useful") => void;
  onFollowUp: (question: string) => void;
  onRetry: () => void;
  running: boolean;
  turn: AskTurn;
}>) {
  const [followUp, setFollowUp] = useState("");
  const [followUpOpen, setFollowUpOpen] = useState(false);

  return (
    <div className={`conversation-branch ${depth > 0 ? "is-nested" : ""}`}>
      <article className={`answer-panel ask-turn ${turn.answer ? "has-answer" : ""}`}>
        <div className="ask-turn__question">
          <span>{depth > 0 ? "Follow-up" : "Question"}</span>
          <p>{turn.question}</p>
        </div>
        {turn.state === "pending" ? (
          <div aria-live="polite" className="ask-request-state" role="status">
            <span>
              <RefreshCw aria-hidden="true" className="is-spinning" size={20} />
            </span>
            <div>
              <b>{activeStage.label}</b>
              <p>{activeStage.detail}</p>
            </div>
            <i />
          </div>
        ) : turn.error ? (
          <div className="ask-inline-error" role="alert">
            <CircleAlert aria-hidden="true" size={20} />
            <div>
              <b>{turn.error.retryable ? "The answer is taking longer" : "Answer unavailable"}</b>
              <p>{turn.error.message}</p>
              {turn.error.requestId && <small>Request {turn.error.requestId}</small>}
            </div>
            {turn.error.retryable && (
              <button
                className="secondary-button"
                disabled={running}
                onClick={onRetry}
                type="button"
              >
                <RefreshCw aria-hidden="true" size={15} />
                Retry safely
              </button>
            )}
          </div>
        ) : turn.answer ? (
          <>
            <header>
              <span>
                <Sparkles aria-hidden="true" size={17} />
                Cited answer
                <FeatureHelp
                  body="Citations come from evidence already owned by the selected project verdicts. Unsupported external claims are not displayed."
                  label="Cited answers"
                />
              </span>
              <span>{formatPercent(turn.answer.confidence)} confidence</span>
            </header>
            <div className="answer-copy">
              <p>{turn.answer.answer}</p>
              {turn.answer.suggestedAction && (
                <div className="answer-action">
                  <TrendingUp aria-hidden="true" size={20} />
                  <span>
                    <small>Suggested next action</small>
                    <b>{turn.answer.suggestedAction}</b>
                  </span>
                </div>
              )}
            </div>
            <section className="answer-evidence">
              <h2>Supporting evidence</h2>
              <ol>
                {turn.answer.citations.map((citation, index) => (
                  <li key={citation.id}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <b>{citation.label}</b>
                      <p>{citation.excerpt}</p>
                      {citation.sourceUrl && (
                        <a href={citation.sourceUrl} rel="noreferrer" target="_blank">
                          Open source <ExternalLink aria-hidden="true" size={13} />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
            <footer>
              <span>{turn.answer.quotaRemaining} questions remaining today</span>
              <button
                aria-pressed={feedback === "useful"}
                className={feedback === "useful" ? "is-active" : ""}
                onClick={() => onFeedback("useful")}
                type="button"
              >
                <Check aria-hidden="true" size={15} />
                Useful
              </button>
              <button
                aria-pressed={feedback === "missing"}
                className={feedback === "missing" ? "is-active" : ""}
                onClick={() => onFeedback("missing")}
                type="button"
              >
                <CircleAlert aria-hidden="true" size={15} />
                Missing context
              </button>
              <button
                aria-expanded={followUpOpen}
                className="ask-follow-up-trigger"
                onClick={() => setFollowUpOpen((current) => !current)}
                type="button"
              >
                <MessageSquareText aria-hidden="true" size={15} />
                Ask a follow-up
              </button>
            </footer>
            {followUpOpen && (
              <form
                className="nested-ask-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (followUp.trim().length < 4) return;
                  onFollowUp(followUp.trim());
                  setFollowUp("");
                  setFollowUpOpen(false);
                }}
              >
                <div>
                  <span>Continue from this answer</span>
                  <p>{turn.answer.answer.slice(0, 180)}</p>
                </div>
                <label>
                  Follow-up question
                  <textarea
                    maxLength={700}
                    onChange={(event) => setFollowUp(event.target.value)}
                    placeholder="Which part of this evidence should I validate first?"
                    rows={3}
                    value={followUp}
                  />
                </label>
                <button
                  className="button"
                  disabled={followUp.trim().length < 4 || running}
                  type="submit"
                >
                  Ask within this answer <Send aria-hidden="true" size={16} />
                </button>
              </form>
            )}
          </>
        ) : null}
      </article>
      {children}
    </div>
  );
}

export function AskSurface({
  onAsk,
  projects,
}: Readonly<{
  onAsk: (projectIds: string[], question: string, idempotencyKey: string) => Promise<AskResponse>;
  projects: Project[];
}>) {
  const [question, setQuestion] = useState("");
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const [turns, setTurns] = useState<AskTurn[]>([]);
  const [feedback, setFeedback] = useState<Record<string, "useful" | "missing">>({});
  const [runningTurnId, setRunningTurnId] = useState<string | null>(null);
  const [stage, setStage] = useState<AskStage>(connectingStage);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (question.trim().length < 4 || !projectId || runningTurnId) return;
    void createTurn(question.trim(), null);
    setQuestion("");
  }

  async function executeTurn(turn: AskTurn) {
    setRunningTurnId(turn.id);
    setStage(connectingStage);
    setTurns((current) =>
      current.map((candidate) =>
        candidate.id === turn.id
          ? { ...candidate, answer: undefined, error: undefined, state: "pending" }
          : candidate,
      ),
    );

    const evidenceTimer = window.setTimeout(
      () =>
        setStage({
          detail: "Reading project facts, verdicts, and owned evidence.",
          label: "Retrieving project evidence",
        }),
      850,
    );
    const synthesisTimer = window.setTimeout(
      () =>
        setStage({
          detail: "Applying evidence rules and preparing the cited response.",
          label: "Building the cited answer",
        }),
      2_600,
    );

    try {
      let answer: AskResponse;
      try {
        answer = await onAsk(turn.projectIds, turn.sentQuestion, turn.idempotencyKey);
      } catch (caught) {
        if (!(caught instanceof ConseraApiError) || !caught.retryable) throw caught;
        setStage({
          detail:
            "Retrying once with the same request identity, so no duplicate question is created.",
          label: "Snowflake is still working",
        });
        await wait(1_200);
        answer = await onAsk(turn.projectIds, turn.sentQuestion, turn.idempotencyKey);
      }
      setTurns((current) =>
        current.map((candidate) =>
          candidate.id === turn.id
            ? { ...candidate, answer, error: undefined, state: "complete" }
            : candidate,
        ),
      );
    } catch (caught) {
      const error =
        caught instanceof ConseraApiError
          ? {
              message: caught.message,
              requestId: caught.requestId,
              retryable: caught.retryable,
            }
          : {
              message: "Consera could not complete that question.",
              requestId: undefined,
              retryable: false,
            };
      setTurns((current) =>
        current.map((candidate) =>
          candidate.id === turn.id ? { ...candidate, error, state: "failed" } : candidate,
        ),
      );
    } finally {
      window.clearTimeout(evidenceTimer);
      window.clearTimeout(synthesisTimer);
      setRunningTurnId(null);
    }
  }

  async function createTurn(nextQuestion: string, parentId: string | null) {
    const parent = parentId ? turns.find((candidate) => candidate.id === parentId) : undefined;
    const turn: AskTurn = {
      answer: undefined,
      error: undefined,
      id: crypto.randomUUID(),
      idempotencyKey: crypto.randomUUID(),
      parentId,
      projectIds: [projectId],
      question: nextQuestion,
      sentQuestion: parent ? scopedFollowUp(parent, nextQuestion) : nextQuestion,
      state: "pending",
    };
    setTurns((current) => [...current, turn]);
    await executeTurn(turn);
  }

  function renderTurn(turn: AskTurn, depth = 0): React.ReactNode {
    const children = turns.filter((candidate) => candidate.parentId === turn.id);
    return (
      <AskTurnCard
        activeStage={stage}
        depth={depth}
        feedback={feedback[turn.id] ?? null}
        key={turn.id}
        onFeedback={(value) => setFeedback((current) => ({ ...current, [turn.id]: value }))}
        onFollowUp={(nextQuestion) => void createTurn(nextQuestion, turn.id)}
        onRetry={() => void executeTurn(turn)}
        running={runningTurnId !== null}
        turn={turn}
      >
        {children.map((child) => renderTurn(child, depth + 1))}
      </AskTurnCard>
    );
  }

  return (
    <section className="surface ask-surface" aria-labelledby="ask-title">
      <header className="surface-heading compact-heading">
        <p className="eyebrow">Cited project intelligence</p>
        <h1 id="ask-title">
          Ask the consequence,
          <br />
          <em>trace the answer.</em>
        </h1>
        <p>
          Ask about opportunities, threats, providers, dependencies, or alert decisions. Every
          external assertion must cite stored evidence.
        </p>
      </header>

      <TutorialCard
        action="Use a suggested question"
        body="Choose one active project, ask one focused question, then use the numbered citations to verify every external claim."
        onAction={() => setQuestion(suggestedQuestions[0])}
        title="Ask a question you can verify"
      />

      <WorkflowRail area="ask" />

      <div className="ask-grid">
        <form className="ask-composer" onSubmit={submit}>
          <label>
            Project context
            <select value={projectId} onChange={(event) => setProjectId(event.target.value)}>
              {projects
                .filter((project) => project.activeProfile)
                .map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Your question
            <textarea
              maxLength={1_000}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Which technology shift deserves my attention today?"
              rows={5}
              value={question}
            />
          </label>
          <div className="suggested-questions">
            <span>Try asking</span>
            {suggestedQuestions.map((suggestion) => (
              <button key={suggestion} onClick={() => setQuestion(suggestion)} type="button">
                {suggestion}
              </button>
            ))}
          </div>
          <button
            className="button"
            disabled={runningTurnId !== null || question.trim().length < 4}
            type="submit"
          >
            {runningTurnId ? (
              <>
                <RefreshCw aria-hidden="true" className="is-spinning" size={18} />
                Answer in progress
              </>
            ) : (
              <>
                Ask Consera <Send aria-hidden="true" size={17} />
              </>
            )}
          </button>
        </form>

        <section className={`conversation-panel ${turns.length ? "has-turns" : ""}`}>
          {turns.length ? (
            <div className="conversation-thread">
              {turns.filter((turn) => turn.parentId === null).map((turn) => renderTurn(turn))}
            </div>
          ) : (
            <div className="answer-empty">
              <div className="answer-orbit">
                <MessageSquareText aria-hidden="true" size={27} />
                <i />
                <i />
                <i />
              </div>
              <b>Your evidence-backed answer will appear here</b>
              <p>
                Consera searches reviewed project facts, published verdicts, and immutable evidence
                records. Unsupported claims are excluded.
              </p>
              <div>
                <BookOpen aria-hidden="true" size={17} />
                Project scoped
                <Search aria-hidden="true" size={17} />
                Evidence retrieved
                <ShieldCheck aria-hidden="true" size={17} />
                Citations required
              </div>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
