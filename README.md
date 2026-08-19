# CSBG Supplemental Grant Assistant

A grant-writing assistant for North Carolina Community Action Agencies (CAAs)
preparing **supplemental funding applications** alongside their core CSBG
allocation. Grant writing at a small CAA can consume a full staff-year;
this tool cuts that down by drafting answers from an agency's own past
applications and aggregate outcomes data, so staff review and correct
instead of writing from a blank page.

## What it does

1. **Agency & program context** — upload past grant applications and
   non-confidential aggregate outcomes data (any file type; `.docx`, `.pdf`,
   and `.txt`/`.md` are extracted to text automatically). Add optional
   background notes.
2. **New application questions** — enter the funder/program and paste in
   (or import from a file) the questions the new application asks.
3. **Draft generation** — the assistant drafts an answer to each question
   using *only* the agency's uploaded material plus general CSBG program
   background (see [Knowledge base](#knowledge-base) below). If the
   uploaded material doesn't support a full answer, the draft is flagged
   `NEEDS INPUT` with a specific clarifying question instead of inventing
   facts.
4. **Review & double-check** — every draft is editable. Each answer must be
   checked off as reviewed, and a final confirmation is required before
   the Word document can be downloaded.
5. **Export** — downloads a formatted `.docx` with each question and its
   answer, ready to paste into the funder's application portal or format.

## Explicitly out of scope

The tool never asks for or accepts personal/client-level data — only
agency-level, non-confidential, aggregate information. There's no
persistent account or database: everything lives in the browser tab's
session and is discarded when the tab closes (see [Data
storage](#data-storage)).

## Knowledge base

`src/lib/knowledgeBase.ts` contains general CSBG program context compiled
from public sources — the NCDHHS Office of Economic Opportunity (which
administers CSBG in North Carolina), the National Community Action
Foundation (NCAF), and the NC Community Action Association (NCCAA) network
— covering the CSBG funding structure, the six national CSBG goals, and the
National Performance Indicator framework. This gives the model shared
vocabulary funders will recognize; it is never used as a source of
agency-specific facts (see `src/lib/stylePrompt.ts` for the grounding rules
that enforce this).

## Getting started

```bash
npm install
cp .env.example .env.local   # then add your ANTHROPIC_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | Yes | Server-side key used to draft answers. Never exposed to the browser. |
| `ANTHROPIC_MODEL` | No | Overrides the default model (`claude-opus-5`). |

## Data storage

This app has no database. Uploaded files are parsed to text in-memory on
the server for a single request and discarded; drafts and context live in
the browser tab's `sessionStorage` only, so nothing persists once the tab
or browser session ends.

## Tech stack

- Next.js (App Router) + TypeScript, Tailwind CSS v4
- `@anthropic-ai/sdk` for drafting
- `mammoth` / `pdf-parse` for `.docx` / `.pdf` text extraction
- `docx` for generating the downloadable Word document

## Project structure

```
src/
  app/
    page.tsx              # wizard shell (client-side, session-only state)
    api/extract/route.ts  # file upload -> extracted text
    api/generate/route.ts # drafts one answer per question via Claude
    api/export/route.ts   # builds the downloadable .docx
  components/              # step UIs (Context, Questions, Review)
  lib/
    knowledgeBase.ts       # CSBG/OEO/NCCAA program background
    stylePrompt.ts         # writing style + grounding rules
    extractText.ts         # per-file text extraction
    context.ts             # bundles + caps uploaded context for the model
    anthropic.ts           # API client + bounded-concurrency helper
```
