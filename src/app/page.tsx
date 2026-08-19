"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { StepIndicator } from "@/components/StepIndicator";
import { ContextStep } from "@/components/ContextStep";
import { QuestionsStep, parseQuestions } from "@/components/QuestionsStep";
import { ReviewStep } from "@/components/ReviewStep";
import { Button, ErrorBanner } from "@/components/ui";
import type { ExtractedDocument, QuestionAnswer } from "@/lib/types";

const STORAGE_KEY = "csbg-grant-assistant-session";

type PersistedState = {
  agencyName: string;
  serviceArea: string;
  backgroundNotes: string;
  pastApplications: ExtractedDocument[];
  aggregateData: ExtractedDocument[];
  funderName: string;
  programName: string;
  deadline: string;
  notes: string;
  questionsText: string;
  results: QuestionAnswer[];
  finalConfirmed: boolean;
  step: number;
};

type Setters = {
  setAgencyName: (v: string) => void;
  setServiceArea: (v: string) => void;
  setBackgroundNotes: (v: string) => void;
  setPastApplications: (v: ExtractedDocument[]) => void;
  setAggregateData: (v: ExtractedDocument[]) => void;
  setFunderName: (v: string) => void;
  setProgramName: (v: string) => void;
  setDeadline: (v: string) => void;
  setNotes: (v: string) => void;
  setQuestionsText: (v: string) => void;
  setResults: (v: QuestionAnswer[]) => void;
  setFinalConfirmed: (v: boolean) => void;
  setStep: (v: number) => void;
};

// Applies a previously persisted session to component state. Kept outside
// the component so the mount effect that hydrates from sessionStorage makes
// a single call rather than a long run of direct setState calls.
function applyPersistedSession(raw: string, setters: Setters) {
  const s: PersistedState = JSON.parse(raw);
  setters.setAgencyName(s.agencyName ?? "");
  setters.setServiceArea(s.serviceArea ?? "");
  setters.setBackgroundNotes(s.backgroundNotes ?? "");
  setters.setPastApplications(s.pastApplications ?? []);
  setters.setAggregateData(s.aggregateData ?? []);
  setters.setFunderName(s.funderName ?? "");
  setters.setProgramName(s.programName ?? "");
  setters.setDeadline(s.deadline ?? "");
  setters.setNotes(s.notes ?? "");
  setters.setQuestionsText(s.questionsText ?? "");
  setters.setResults(s.results ?? []);
  setters.setFinalConfirmed(s.finalConfirmed ?? false);
  setters.setStep(s.step ?? 1);
}

export default function Home() {
  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState(1);

  const [agencyName, setAgencyName] = useState("");
  const [serviceArea, setServiceArea] = useState("");
  const [backgroundNotes, setBackgroundNotes] = useState("");
  const [pastApplications, setPastApplications] = useState<ExtractedDocument[]>([]);
  const [aggregateData, setAggregateData] = useState<ExtractedDocument[]>([]);

  const [funderName, setFunderName] = useState("");
  const [programName, setProgramName] = useState("");
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");
  const [questionsText, setQuestionsText] = useState("");

  const [results, setResults] = useState<QuestionAnswer[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [finalConfirmed, setFinalConfirmed] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Session-only persistence: sessionStorage clears when the tab/browser
  // session ends, so nothing survives beyond the working session.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        applyPersistedSession(raw, {
          setAgencyName,
          setServiceArea,
          setBackgroundNotes,
          setPastApplications,
          setAggregateData,
          setFunderName,
          setProgramName,
          setDeadline,
          setNotes,
          setQuestionsText,
          setResults,
          setFinalConfirmed,
          setStep,
        });
      }
    } catch {
      // ignore corrupt session state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const state: PersistedState = {
      agencyName,
      serviceArea,
      backgroundNotes,
      pastApplications,
      aggregateData,
      funderName,
      programName,
      deadline,
      notes,
      questionsText,
      results,
      finalConfirmed,
      step,
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [
    hydrated,
    agencyName,
    serviceArea,
    backgroundNotes,
    pastApplications,
    aggregateData,
    funderName,
    programName,
    deadline,
    notes,
    questionsText,
    results,
    finalConfirmed,
    step,
  ]);

  const questions = parseQuestions(questionsText);

  async function handleGenerate() {
    setGenerating(true);
    setGenerateError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agencyContext: { agencyName, serviceArea, backgroundNotes, pastApplications, aggregateData },
          application: { funderName, programName, deadline, notes },
          questions,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not generate drafts.");

      setResults(
        data.results.map((r: { question: string; answer: string; needsInput: boolean }, i: number) => ({
          id: `qa-${i}-${Date.now()}`,
          question: r.question,
          answer: r.answer,
          needsInput: r.needsInput,
          reviewed: false,
        })),
      );
      setWarnings(data.warnings || []);
      setFinalConfirmed(false);
      setStep(3);
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : "Could not generate drafts.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    setExportError(null);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agencyName,
          funderName,
          programName,
          qa: results.map((r) => ({ question: r.question, answer: r.answer })),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Could not export document.");
      }
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="(.+)"/);
      const filename = match ? match[1] : "grant_application.docx";

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Could not export document.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-paper">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
          <div className="mb-8">
            <StepIndicator current={step} />
          </div>

          {step === 1 && (
            <ContextStep
              agencyName={agencyName}
              setAgencyName={setAgencyName}
              serviceArea={serviceArea}
              setServiceArea={setServiceArea}
              backgroundNotes={backgroundNotes}
              setBackgroundNotes={setBackgroundNotes}
              pastApplications={pastApplications}
              setPastApplications={setPastApplications}
              aggregateData={aggregateData}
              setAggregateData={setAggregateData}
            />
          )}

          {step === 2 && (
            <QuestionsStep
              funderName={funderName}
              setFunderName={setFunderName}
              programName={programName}
              setProgramName={setProgramName}
              deadline={deadline}
              setDeadline={setDeadline}
              notes={notes}
              setNotes={setNotes}
              questionsText={questionsText}
              setQuestionsText={setQuestionsText}
            />
          )}

          {step === 3 && (
            <ReviewStep
              results={results}
              setResults={setResults}
              warnings={warnings}
              finalConfirmed={finalConfirmed}
              setFinalConfirmed={setFinalConfirmed}
              onExport={handleExport}
              exporting={exporting}
              exportError={exportError}
            />
          )}

          {generateError && step === 2 && (
            <div className="mt-4">
              <ErrorBanner message={generateError} />
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
            <Button
              variant="secondary"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
            >
              Back
            </Button>

            {step === 1 && (
              <Button onClick={() => setStep(2)} disabled={!agencyName.trim()}>
                Continue to questions
              </Button>
            )}

            {step === 2 && (
              <Button onClick={handleGenerate} disabled={questions.length === 0 || generating}>
                {generating
                  ? `Drafting ${questions.length} answer${questions.length === 1 ? "" : "s"}…`
                  : `Generate ${questions.length || ""} draft answer${questions.length === 1 ? "" : "s"}`}
              </Button>
            )}

            {step === 3 && (
              <Button variant="secondary" onClick={handleGenerate} disabled={generating}>
                {generating ? "Regenerating…" : "Regenerate all drafts"}
              </Button>
            )}
          </div>
        </div>
      </main>
      <footer className="border-t border-line bg-panel">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4 text-xs text-ink-soft">
          Session-only: uploaded files and drafts stay in this browser tab and are not stored on a
          server. Grounded in North Carolina CSBG program context from NCDHHS OEO and the NC
          Community Action network.
        </div>
      </footer>
    </>
  );
}
