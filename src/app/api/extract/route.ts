import { NextRequest, NextResponse } from "next/server";
import { extractText } from "@/lib/extractText";
import type { ExtractedDocument } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Could not read the uploaded files. Please try again." },
      { status: 400 },
    );
  }

  const files = formData.getAll("files").filter((f): f is File => f instanceof File);

  if (files.length === 0) {
    return NextResponse.json(
      { error: "No files were included in the upload." },
      { status: 400 },
    );
  }

  const documents: ExtractedDocument[] = [];
  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const id = `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const doc = await extractText(id, file.name, file.type || "", buffer);
    documents.push(doc);
  }

  return NextResponse.json({ documents });
}
