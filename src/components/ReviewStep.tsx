"use client";

import { Button, Card, ErrorBanner, SectionHeading, inputClass } from "@/components/ui";
import type { QuestionAnswer } from "@/lib/types";

export function ReviewStep({
  results,
  setResults,
  warnings,
  finalConfirmed,
  setFinalConfirmed,
  onExport,
  exporting,
  exportError,
}: {
  results: QuestionAnswer[];
  setResults: (r: QuestionAnswer[]) => void;
  warnings: string[];
  finalConfirmed: boolean;
  setFinalConfirmed: (v: boolean) => void;
  onExport: () => void;
  exporting: boolean;
  exportError: string | null;
}) {
  const allReviewed = results.length > 0 && results.every((r) => r.reviewed);
  const flaggedCount = results.filter((r) => r.needsInput).length;

  function update(id: string, patch: Partial<QuestionAnswer>) {
    setResults(results.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  return (
    <div>
      <SectionHeading
        eyebrow="Step 3 of 3"
        title="Review & double-check"
        description="Read every draft answer against your own knowledge before export. Edit anything that needs a correction, resolve anything flagged as needing input, then mark each answer reviewed."
      />

      {warnings.length > 0 && (
        <div className="mb-4 space-y-2">
          {warnings.map((w, i) => (
            <div
              key={i}
              className="rounded-md border border-amber-border bg-amber-bg text-amber-text text-sm px-4 py-2.5"
            >
              {w}
            </div>
          ))}
        </div>
      )}

      {flaggedCount > 0 && (
        <div className="mb-4 rounded-md border border-amber-border bg-amber-bg text-amber-text text-sm px-4 py-2.5">
          {flaggedCount} answer{flaggedCount === 1 ? "" : "s"} {flaggedCount === 1 ? "needs" : "need"}{" "}
          additional information before {flaggedCount === 1 ? "it is" : "they are"} complete. They are marked below — the assistant did not fabricate specifics it
          wasn&apos;t given.
        </div>
      )}

      <div className="space-y-4">
        {results.map((item, index) => (
          <Card
            key={item.id}
            className={`p-5 ${item.needsInput ? "border-amber-border" : item.reviewed ? "border-ok-border" : ""}`}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-heading text-lg text-navy-deep font-semibold">
                {index + 1}. {item.question}
              </h3>
              {item.needsInput && (
                <span className="shrink-0 rounded-full bg-amber-border/20 px-2.5 py-1 text-xs font-semibold text-amber-text">
                  Needs input
                </span>
              )}
            </div>

            <textarea
              className={`${inputClass} mt-3 min-h-32`}
              value={item.answer}
              onChange={(e) =>
                update(item.id, {
                  answer: e.target.value,
                  reviewed: false,
                  needsInput: /^NEEDS INPUT:/m.test(e.target.value),
                })
              }
            />

            <label className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
              <input
                type="checkbox"
                checked={item.reviewed}
                onChange={(e) => update(item.id, { reviewed: e.target.checked })}
                className="h-4 w-4 rounded border-line accent-navy"
              />
              I have reviewed this answer for accuracy and it is ready to include.
            </label>
          </Card>
        ))}
      </div>

      {results.length > 0 && (
        <Card className="mt-6 p-5">
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={finalConfirmed}
              disabled={!allReviewed}
              onChange={(e) => setFinalConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-line accent-navy"
            />
            <span className={allReviewed ? "text-ink" : "text-ink-soft"}>
              Final double-check: I confirm every answer above has been reviewed against my
              agency&apos;s actual records, contains no fabricated information, and is ready to submit
              as a draft.
              {!allReviewed && (
                <span className="block text-xs text-amber-text mt-1">
                  Mark every answer above as reviewed to unlock this confirmation.
                </span>
              )}
            </span>
          </label>

          {exportError && (
            <div className="mt-4">
              <ErrorBanner message={exportError} />
            </div>
          )}

          <div className="mt-4 flex justify-end">
            <Button onClick={onExport} disabled={!finalConfirmed || exporting}>
              {exporting ? "Preparing document…" : "Download Word document"}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
