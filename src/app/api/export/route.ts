import { NextRequest, NextResponse } from "next/server";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from "docx";

export const runtime = "nodejs";

type ExportBody = {
  agencyName: string;
  funderName: string;
  programName: string;
  qa: { question: string; answer: string }[];
};

function safeFileSegment(value: string, fallback: string) {
  const cleaned = value.trim().replace(/[^a-z0-9\- ]/gi, "").trim();
  return (cleaned || fallback).replace(/\s+/g, "_").slice(0, 60);
}

export async function POST(req: NextRequest) {
  let body: ExportBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed request body." }, { status: 400 });
  }

  if (!body.qa || body.qa.length === 0) {
    return NextResponse.json(
      { error: "There are no reviewed questions and answers to export." },
      { status: 400 },
    );
  }

  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const children: Paragraph[] = [
    new Paragraph({
      text: body.agencyName || "Community Action Agency",
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: [body.programName, body.funderName].filter(Boolean).join(" — ") ||
            "Supplemental Grant Application",
          italics: true,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [new TextRun({ text: `Prepared ${today}`, size: 20, color: "555555" })],
    }),
  ];

  body.qa.forEach((item, index) => {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 360, after: 120 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 4, color: "1F3A5F" },
        },
        children: [new TextRun({ text: `${index + 1}. ${item.question}` })],
      }),
    );

    const paragraphs = item.answer.split(/\n{2,}/).filter((p) => p.trim().length > 0);
    if (paragraphs.length === 0) {
      children.push(new Paragraph({ text: "" }));
    }
    for (const para of paragraphs) {
      children.push(
        new Paragraph({
          spacing: { after: 200 },
          children: [new TextRun({ text: para.trim() })],
        }),
      );
    }
  });

  const doc = new Document({
    sections: [{ children }],
    styles: {
      default: {
        document: {
          run: { font: "Georgia", size: 22 },
        },
      },
    },
  });

  const buffer = await Packer.toBuffer(doc);
  const filename = `${safeFileSegment(body.agencyName, "agency")}_${safeFileSegment(
    body.programName || body.funderName,
    "grant_application",
  )}.docx`;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
