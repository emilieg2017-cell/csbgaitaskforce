import type { AgencyContext, ApplicationInfo, ExtractedDocument } from "./types";

// Overall ceiling across all uploaded context, independent of the
// per-document cap in extractText.ts. Keeps prompts well inside the model's
// context window even when an agency uploads a large volume of material.
const MAX_TOTAL_CHARS = 260_000;

function renderDocs(label: string, docs: ExtractedDocument[], budget: { remaining: number }) {
  const usable = docs.filter((d) => d.kind === "text" && d.text.trim().length > 0);
  if (usable.length === 0) return { block: "", omitted: [] as string[] };

  const parts: string[] = [`### ${label}`];
  const omitted: string[] = [];

  for (const doc of usable) {
    if (budget.remaining <= 0) {
      omitted.push(doc.name);
      continue;
    }
    const slice = doc.text.slice(0, budget.remaining);
    budget.remaining -= slice.length;
    if (slice.length < doc.text.length) omitted.push(`${doc.name} (partially included)`);
    parts.push(`--- ${doc.name} ---\n${slice}`);
  }

  return { block: parts.join("\n\n"), omitted };
}

export function buildContextBlock(
  agencyContext: AgencyContext,
  application: ApplicationInfo,
): { context: string; warnings: string[] } {
  const budget = { remaining: MAX_TOTAL_CHARS };
  const warnings: string[] = [];

  const header = [
    `Agency name: ${agencyContext.agencyName || "(not provided)"}`,
    `Service area: ${agencyContext.serviceArea || "(not provided)"}`,
    application.funderName ? `This application is being submitted to: ${application.funderName}` : "",
    application.programName ? `Program / funding opportunity: ${application.programName}` : "",
    application.notes ? `Application-specific notes from the user: ${application.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const notes = agencyContext.backgroundNotes.trim()
    ? `### Agency background notes (provided directly by the user)\n${agencyContext.backgroundNotes.trim()}`
    : "";

  const past = renderDocs(
    "Past grant applications (uploaded by the agency)",
    agencyContext.pastApplications,
    budget,
  );
  const aggregate = renderDocs(
    "Non-confidential aggregate outcomes / program data (uploaded by the agency)",
    agencyContext.aggregateData,
    budget,
  );

  if (past.omitted.length) {
    warnings.push(
      `Some past application content was too large to fully include and was truncated: ${past.omitted.join(", ")}.`,
    );
  }
  if (aggregate.omitted.length) {
    warnings.push(
      `Some aggregate data content was too large to fully include and was truncated: ${aggregate.omitted.join(", ")}.`,
    );
  }

  const context = [
    "### Application context",
    header,
    notes,
    past.block,
    aggregate.block,
  ]
    .filter(Boolean)
    .join("\n\n");

  return { context, warnings };
}
