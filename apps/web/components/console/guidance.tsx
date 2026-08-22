"use client";

import {
  ArrowRight,
  BookOpen,
  Bot,
  BrainCircuit,
  CircleDot,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  CopyCheck,
  Database,
  ExternalLink,
  FileCheck2,
  FileText,
  FolderCheck,
  ListFilter,
  MailCheck,
  MessageCircleQuestion,
  MessageSquareText,
  Play,
  Quote,
  RadioTower,
  ScanSearch,
  ScanText,
  ScrollText,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import {
  findGuidanceAnswer,
  guideVideoUrl,
  surfaceGuidance,
  type GuideArea,
} from "../../lib/product-guidance";

const workflowIcons: Record<GuideArea, readonly LucideIcon[]> = {
  overview: [FolderCheck, RadioTower, ListFilter, BrainCircuit, MailCheck],
  projects: [FileText, ScanText, UserCheck, ShieldCheck],
  intelligence: [RadioTower, ListFilter, ScanSearch, BrainCircuit, FileCheck2],
  alerts: [FileCheck2, SlidersHorizontal, CopyCheck, MailCheck, ScrollText],
  ask: [MessageSquareText, Database, BrainCircuit, ShieldCheck, Quote],
};

export function WorkflowRail({ area }: Readonly<{ area: GuideArea }>) {
  return (
    <section aria-label={`${surfaceGuidance[area].label} workflow`} className="workflow-rail">
      <div className="workflow-rail__label">
        <span>How it works</span>
        <b>{surfaceGuidance[area].label}</b>
      </div>
      <ol>
        {surfaceGuidance[area].workflow.map((step, index) => {
          const Icon = workflowIcons[area][index] ?? CircleDot;
          return (
            <li key={step.title}>
              <i>
                <Icon aria-hidden="true" size={17} />
                <small>{String(index + 1).padStart(2, "0")}</small>
              </i>
              <span>
                <b>{step.title}</b>
                <small>{step.body}</small>
              </span>
              {index < surfaceGuidance[area].workflow.length - 1 && (
                <ArrowRight aria-hidden="true" size={15} />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function FeatureHelp({
  body,
  label,
}: Readonly<{
  body: string;
  label: string;
}>) {
  return (
    <details className="feature-help">
      <summary aria-label={`About ${label}`} title={`About ${label}`}>
        <CircleHelp aria-hidden="true" size={16} />
      </summary>
      <div>
        <b>{label}</b>
        <p>{body}</p>
      </div>
    </details>
  );
}

export function TutorialCard({
  action,
  body,
  onAction,
  title,
}: Readonly<{
  action: string;
  body: string;
  onAction: () => void;
  title: string;
}>) {
  return (
    <aside className="tutorial-card">
      <span>
        <Sparkles aria-hidden="true" size={18} />
      </span>
      <div>
        <small>Quick start</small>
        <b>{title}</b>
        <p>{body}</p>
      </div>
      <button className="secondary-button" onClick={onAction} type="button">
        {action} <ArrowRight aria-hidden="true" size={16} />
      </button>
    </aside>
  );
}

export function GuideCarousel({
  area,
  onClose,
}: Readonly<{
  area: GuideArea;
  onClose: () => void;
}>) {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const guide = surfaceGuidance[area];
  const current = guide.tour[step] ?? guide.tour[0]!;

  return (
    <div className="modal-backdrop guide-backdrop" role="presentation">
      <motion.section
        animate={{ opacity: 1, scale: 1, y: 0 }}
        aria-labelledby="guide-title"
        aria-modal="true"
        className="guide-carousel"
        initial={{ opacity: 0, scale: 0.98, y: 12 }}
        role="dialog"
        transition={{ duration: reducedMotion ? 0 : 0.22 }}
      >
        <header>
          <span>
            <BookOpen aria-hidden="true" size={18} />
            {guide.label} guide
          </span>
          <button aria-label="Close page guide" onClick={onClose} type="button">
            <X aria-hidden="true" size={19} />
          </button>
        </header>
        <div
          className="guide-carousel__progress"
          role="progressbar"
          aria-valuemax={guide.tour.length}
          aria-valuemin={1}
          aria-valuenow={step + 1}
          style={{ gridTemplateColumns: `repeat(${guide.tour.length}, 1fr)` }}
        >
          {guide.tour.map((item, index) => (
            <i className={index <= step ? "is-active" : ""} key={item.title} />
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            animate={{ opacity: 1, x: 0 }}
            className="guide-carousel__body"
            initial={{ opacity: 0, x: reducedMotion ? 0 : 12 }}
            key={`${area}-${step}`}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
          >
            <span>
              Step {step + 1} of {guide.tour.length}
            </span>
            <h2 id="guide-title">{current.title}</h2>
            <p>{current.body}</p>
            <div className={`guide-visual guide-visual--${area}`} aria-hidden="true">
              <i />
              <i />
              <i />
              <b>{String(step + 1).padStart(2, "0")}</b>
            </div>
          </motion.div>
        </AnimatePresence>
        <footer>
          <a href={guideVideoUrl} rel="noreferrer" target="_blank">
            <Play aria-hidden="true" size={16} />
            Watch product guide
            <ExternalLink aria-hidden="true" size={13} />
          </a>
          <div>
            <button
              aria-label="Previous guide step"
              className="secondary-button"
              disabled={step === 0}
              onClick={() => setStep((currentStep) => Math.max(0, currentStep - 1))}
              type="button"
            >
              <ChevronLeft aria-hidden="true" size={17} />
              Back
            </button>
            {step === guide.tour.length - 1 ? (
              <button className="button" onClick={onClose} type="button">
                Done
              </button>
            ) : (
              <button
                className="button"
                onClick={() =>
                  setStep((currentStep) => Math.min(guide.tour.length - 1, currentStep + 1))
                }
                type="button"
              >
                Next <ChevronRight aria-hidden="true" size={17} />
              </button>
            )}
          </div>
        </footer>
      </motion.section>
    </div>
  );
}

const quickQuestions = [
  "How do I add a project?",
  "How does a focused scan work?",
  "Why was an alert suppressed?",
] as const;

export function GlobalAssistant({
  activeArea,
  onNavigate,
  onOpenGuide,
}: Readonly<{
  activeArea: GuideArea;
  onNavigate: (area: GuideArea) => void;
  onOpenGuide: (area: GuideArea) => void;
}>) {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState(() => ({
    answer: surfaceGuidance[activeArea].description,
    area: activeArea,
    label: `Open ${surfaceGuidance[activeArea].label} guide`,
  }));

  function ask(value: string) {
    const trimmed = value.trim();
    if (trimmed.length < 3) return;
    setResponse(findGuidanceAnswer(trimmed));
    setQuestion("");
  }

  return (
    <>
      <button
        aria-expanded={open}
        aria-label={open ? "Close Ask Consera guide" : "Open Ask Consera guide"}
        className={`assistant-launcher ${open ? "is-open" : ""}`}
        onClick={() => setOpen((current) => !current)}
        type="button"
      >
        {open ? (
          <X aria-hidden="true" size={21} />
        ) : (
          <MessageCircleQuestion aria-hidden="true" size={22} />
        )}
        <span>{open ? "Close" : "Ask Consera"}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.aside
            animate={{ opacity: 1, scale: 1, y: 0 }}
            aria-label="Ask Consera product guide"
            className="assistant-panel"
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
          >
            <header>
              <span>
                <Bot aria-hidden="true" size={20} />
              </span>
              <div>
                <b>Ask Consera</b>
                <small>Product guide</small>
              </div>
              <i />
            </header>
            <div className="assistant-panel__intro">
              <p>{response.answer}</p>
              <button
                onClick={() => {
                  onNavigate(response.area);
                  if (response.label.includes("guide")) onOpenGuide(response.area);
                }}
                type="button"
              >
                {response.label} <ArrowRight aria-hidden="true" size={15} />
              </button>
            </div>
            <div className="assistant-quick-questions">
              {quickQuestions.map((item) => (
                <button key={item} onClick={() => ask(item)} type="button">
                  {item}
                </button>
              ))}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                ask(question);
              }}
            >
              <label htmlFor="product-guide-question">Ask how a feature works</label>
              <div>
                <input
                  id="product-guide-question"
                  maxLength={240}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="How do I run a live scan?"
                  value={question}
                />
                <button
                  aria-label="Ask product guide"
                  disabled={question.trim().length < 3}
                  type="submit"
                >
                  <Send aria-hidden="true" size={17} />
                </button>
              </div>
            </form>
            <footer>
              <button onClick={() => onOpenGuide(activeArea)} type="button">
                <BookOpen aria-hidden="true" size={15} />
                Current page guide
              </button>
              <button onClick={() => onNavigate("ask")} type="button">
                <Sparkles aria-hidden="true" size={15} />
                Ask about my project
              </button>
            </footer>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
