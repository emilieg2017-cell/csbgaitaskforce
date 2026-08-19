import type { ExtractedDocument } from "./types";

// Cap per-document extracted text so a handful of large uploads cannot blow
// past the model's usable context window. This is a soft ceiling, not
// content loss reporting silently — callers surface `truncated` to the user.
const MAX_CHARS_PER_DOC = 40_000;

const TEXT_EXTENSIONS = [".txt", ".md", ".csv", ".rtf"];

function extensionOf(name: string) {
  const idx = name.lastIndexOf(".");
  return idx === -1 ? "" : name.slice(idx).toLowerCase();
}

function clamp(text: string): { text: string; truncated: boolean } {
  const cleaned = text.replace(/\r\n/g, "\n").trim();
  if (cleaned.length <= MAX_CHARS_PER_DOC) {
    return { text: cleaned, truncated: false };
  }
  return { text: cleaned.slice(0, MAX_CHARS_PER_DOC), truncated: true };
}

export async function extractText(
  id: string,
  name: string,
  mimeType: string,
  buffer: Buffer,
): Promise<ExtractedDocument> {
  const ext = extensionOf(name);

  try {
    if (ext === ".docx" || mimeType.includes("wordprocessingml")) {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      const { text, truncated } = clamp(result.value);
      if (!text) {
        return {
          id,
          name,
          kind: "unsupported",
          text: "",
          truncated: false,
          message: "No readable text found in this .docx file.",
        };
      }
      return { id, name, kind: "text", text, truncated };
    }

    if (ext === ".pdf" || mimeType === "application/pdf") {
      const { PDFParse } = await import("pdf-parse");
      const parser = new PDFParse({ data: new Uint8Array(buffer) });
      try {
        const result = await parser.getText();
        const { text, truncated } = clamp(result.text);
        if (!text) {
          return {
            id,
            name,
            kind: "unsupported",
            text: "",
            truncated: false,
            message:
              "No extractable text found in this PDF (it may be a scanned image).",
          };
        }
        return { id, name, kind: "text", text, truncated };
      } finally {
        await parser.destroy();
      }
    }

    if (TEXT_EXTENSIONS.includes(ext) || mimeType.startsWith("text/")) {
      const { text, truncated } = clamp(buffer.toString("utf-8"));
      return { id, name, kind: "text", text, truncated };
    }

    if (ext === ".doc") {
      return {
        id,
        name,
        kind: "unsupported",
        text: "",
        truncated: false,
        message:
          "Legacy .doc files are not supported for text extraction. Please re-save as .docx, .pdf, or .txt.",
      };
    }

    return {
      id,
      name,
      kind: "unsupported",
      text: "",
      truncated: false,
      message:
        "This file type isn't supported for automatic text extraction. It was uploaded but its content will not be used to draft answers.",
    };
  } catch (err) {
    return {
      id,
      name,
      kind: "error",
      text: "",
      truncated: false,
      message:
        err instanceof Error
          ? `Could not read this file: ${err.message}`
          : "Could not read this file.",
    };
  }
}
