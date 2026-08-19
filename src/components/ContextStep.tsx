"use client";

import { Card, FieldLabel, HelpText, SectionHeading, inputClass } from "@/components/ui";
import { FileUpload } from "@/components/FileUpload";
import type { ExtractedDocument } from "@/lib/types";

export function ContextStep({
  agencyName,
  setAgencyName,
  serviceArea,
  setServiceArea,
  backgroundNotes,
  setBackgroundNotes,
  pastApplications,
  setPastApplications,
  aggregateData,
  setAggregateData,
}: {
  agencyName: string;
  setAgencyName: (v: string) => void;
  serviceArea: string;
  setServiceArea: (v: string) => void;
  backgroundNotes: string;
  setBackgroundNotes: (v: string) => void;
  pastApplications: ExtractedDocument[];
  setPastApplications: (docs: ExtractedDocument[]) => void;
  aggregateData: ExtractedDocument[];
  setAggregateData: (docs: ExtractedDocument[]) => void;
}) {
  return (
    <div>
      <SectionHeading
        eyebrow="Step 1 of 3"
        title="Agency & program context"
        description="Upload your agency's past grant applications and non-confidential aggregate outcomes data. The assistant only draws on this material, your notes below, and general CSBG program background — it will never ask for or use personal client data."
      />

      <Card className="p-6 space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="agencyName">Agency name</FieldLabel>
            <input
              id="agencyName"
              className={inputClass}
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              placeholder="e.g. Piedmont Community Action, Inc."
            />
          </div>
          <div>
            <FieldLabel htmlFor="serviceArea">Service area</FieldLabel>
            <input
              id="serviceArea"
              className={inputClass}
              value={serviceArea}
              onChange={(e) => setServiceArea(e.target.value)}
              placeholder="e.g. Alamance, Caswell, and Orange counties"
            />
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="backgroundNotes">Background notes (optional)</FieldLabel>
          <textarea
            id="backgroundNotes"
            className={`${inputClass} min-h-28`}
            value={backgroundNotes}
            onChange={(e) => setBackgroundNotes(e.target.value)}
            placeholder="Anything not captured in your uploaded documents: mission focus, recent milestones, partnerships, current priorities."
          />
          <HelpText>
            Only factual, non-confidential information. Do not include names or personal details of
            individual clients.
          </HelpText>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <FileUpload
              label="Past grant applications"
              helpText="Previously submitted applications (.docx, .pdf, .txt work best for text extraction)."
              documents={pastApplications}
              onChange={setPastApplications}
            />
          </div>
          <div>
            <FileUpload
              label="Non-confidential aggregate data"
              helpText="Outcomes summaries, annual report excerpts, program statistics — aggregate only, no client-level data."
              documents={aggregateData}
              onChange={setAggregateData}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
