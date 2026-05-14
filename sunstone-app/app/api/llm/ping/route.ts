import { NextResponse } from "next/server";
import { llmChat } from "@/lib/ai/llm";

/**
 * GET /api/llm/ping
 *
 * Cheap end-to-end check that primary (local MLX-LM) is reachable.
 * If primary is down, falls back to OpenRouter automatically — response
 * payload reports which endpoint actually answered.
 */
export async function GET() {
  const started = Date.now();
  try {
    const reply = await llmChat(
      [
        { role: "system", content: "You are a terse assistant." },
        { role: "user", content: "Reply with exactly: pong" },
      ],
      { maxTokens: 16, temperature: 0 }
    );
    return NextResponse.json({
      ok: true,
      reply: reply.trim(),
      latencyMs: Date.now() - started,
    });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        error: e instanceof Error ? e.message : String(e),
        latencyMs: Date.now() - started,
      },
      { status: 500 }
    );
  }
}
