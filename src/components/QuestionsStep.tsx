"use client";

import { useRef, useState } from "react";
import { Card, FieldLabel, HelpText, SectionHeading, inputClass } from "@/components/ui";

export function parseQuestions(raw: string): string[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^(\d+[.)]|[-*•])\s*/, ""))
    .filter((line) => line.length > 0);
}

export function QuestionsStep({
  funderName,
  setFunderName,
  programName,
  setProgramName,
  deadline,
  setDeadline,
  notes,
  setNotes,
  questionsText,
  setQuestionsText,
}: {
  funderName: string;
  setFunderName: (v: string) => void;
  programName: string;
  setProgramName: (v: string) => void;
  deadline: string;
  setDeadline: (v: string) => void;
  notes: string;
  setNotes: (v: string) => void;
  questionsText: string;
  setQuestionsText: (v: string) => void;
}) {
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const questions = parseQuestions(questionsText);

  async function importFile(file: File) {
    setImporting(true);
    setImportError(null);
    try {
      const formData = new FormData();
      formData.append("files", file);
      const res = await fetch("/api/extract", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed.");
      const doc = data.documents?.[0];
      if (!doc || doc.kind !== "text" || !doc.text) {
        throw new Error(
          doc?.message || "Could not extract text from that file. Paste the questions in manually instead.",
        );
      }
      setQuestionsText((questionsText ? questionsText + "\n" : "") + doc.text);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Import failed.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div>
      <SectionHeading
        eyebrow="Step 2 of 3"
        title="New application questions"
        description="Tell us about this supplemental funding opportunity, then paste in or import the questions the application asks. Review the parsed list below before generating drafts."
      />

      <Card className="p-6 space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <FieldLabel htmlFor="funderName">Funder / agency</FieldLabel>
            <input
              id="funderName"
              className={inputClass}
              value={funderName}
              onChange={(e) => setFunderName(e.target.value)}
              placeholder="e.g. NCDHHS OEO"
            />
          </div>
          <div>
            <FieldLabel htmlFor="programName">Funding opportunity</FieldLabel>
            <input
              id="programName"
              className={inputClass}
              value={programName}
              onChange={(e) => setProgramName(e.target.value)}
              placeholder="e.g. CSBG Discretionary Supplemental Grant"
            />
          </div>
          <div>
            <FieldLabel htmlFor="deadline">Deadline (optional)</FieldLabel>
            <input
              id="deadline"
              className={inputClass}
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="e.g. October 15, 2026"
            />
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="notes">Notes specific to this application (optional)</FieldLabel>
          <textarea
            id="notes"
            className={`${inputClass} min-h-20`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Word limits, required focus areas, formatting requirements, anything the funder specified."
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="questionsText">Application questions</FieldLabel>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="text-xs font-semibold text-navy hover:underline"
                disabled={importing}
              >
                {importing ? "Importing…" : "Import from file"}
              </button>
              <input
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) importFile(e.target.files[0]);
                  e.target.value = "";
                }}
              />
            </div>
          </div>
          <textarea
            id="questionsText"
            className={`${inputClass} min-h-48 leading-relaxed`}
            value={questionsText}
            onChange={(e) => setQuestionsText(e.target.value)}
            placeholder={"One question per line, e.g.:\nWhat high-level outcomes has your agency achieved utilizing CSBG dollars in the last year to date?\nDescribe your agency's capacity to administer supplemental funds."}
          />
          {importError && <p className="mt-1 text-xs text-error-text">{importError}</p>}
          <HelpText>
            {questions.length === 0
              ? "No questions parsed yet."
              : `${questions.length} question${questions.length === 1 ? "" : "s"} parsed, one per line.`}{" "}
            Imported files are appended as raw text — edit the list so each question is on its own
            line before continuing.
          </HelpText>
        </div>
      </Card>
    </div>
  );
}
