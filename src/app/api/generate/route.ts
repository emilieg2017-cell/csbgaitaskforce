import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getClient, MODEL_ID, mapWithConcurrency } from "@/lib/anthropic";
import { buildContextBlock } from "@/lib/context";
import { buildSystemPrompt } from "@/lib/stylePrompt";
import { CSBG_KNOWLEDGE_BASE } from "@/lib/knowledgeBase";
import type { GenerateRequestBody, GenerateResponseBody } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 300;

const CONCURRENCY = 3;

function firstText(message: Anthropic.Message): string {
  const block = message.content.find((b) => b.type === "text");
  return block && block.type === "text" ? block.text.trim() : "";
}

export async function POST(req: NextRequest) {
  let body: GenerateRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed request body." }, { status: 400 });
  }

  const questions = (body.questions || []).map((q) => q.trim()).filter(Boolean);
  if (questions.length === 0) {
    return NextResponse.json(
      { error: "No application questions were provided." },
      { status: 400 },
    );
  }

  let client: ReturnType<typeof getClient>;
  try {
    client = getClient();
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server is not configured." },
      { status: 500 },
    );
  }

  const { context, warnings } = buildContextBlock(body.agencyContext, body.application);
  const system = buildSystemPrompt(CSBG_KNOWLEDGE_BASE);

  const hasAnyContext =
    body.agencyContext.backgroundNotes.trim().length > 0 ||
    body.agencyContext.pastApplications.some((d) => d.kind === "text") ||
    body.agencyContext.aggregateData.some((d) => d.kind === "text");

  if (!hasAnyContext) {
    warnings.push(
      "No usable agency context was uploaded, so drafts will mostly be flagged as needing input.",
    );
  }

  try {
    const results = await mapWithConcurrency(questions, CONCURRENCY, async (question) => {
      const message = await client.messages.create({
        model: MODEL_ID,
        max_tokens: 3000,
        system,
        messages: [
          {
            role: "user",
            content: `AGENCY-PROVIDED CONTEXT:\n${context || "(no context uploaded)"}\n\nAPPLICATION QUESTION:\n${question}`,
          },
        ],
      });

      const text = firstText(message);
      const needsInput = /^NEEDS INPUT:/m.test(text) || text.length === 0;
      return {
        question,
        answer: text || "NEEDS INPUT: The model returned no draft for this question. Try regenerating or answer it manually.",
        needsInput,
      };
    });

    const responseBody: GenerateResponseBody = { results, warnings };
    return NextResponse.json(responseBody);
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        { error: "The server's Anthropic API key was rejected. Check ANTHROPIC_API_KEY." },
        { status: 500 },
      );
    }
    if (err instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "Rate limited by the AI provider. Please wait a moment and try again." },
        { status: 429 },
      );
    }
    if (err instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `AI provider error: ${err.message}` },
        { status: 502 },
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unexpected error generating drafts." },
      { status: 500 },
    );
  }
}
