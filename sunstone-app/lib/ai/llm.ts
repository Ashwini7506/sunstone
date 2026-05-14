/**
 * LLM client. Plain fetch, no SDK dep.
 *
 * Wire protocol: OpenAI-compatible /v1/chat/completions JSON shape.
 * Same body works against local MLX-LM server (dev), Together AI (prod),
 * and OpenRouter (fallback) without code change — only env vars.
 *
 * Primary  = local Llama (later: fine-tuned Sunstone variant on Together AI)
 * Fallback = OpenRouter (Llama 3.1 70B Instruct)
 */

import { log } from "@/lib/logger";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export interface LlmOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  // When true, asks the server to constrain output to a JSON object.
  // Local MLX-LM and OpenRouter both honour this; Together AI honours it too.
  json?: boolean;
  // Optional: seconds. Falls through to fallback if primary exceeds this.
  timeoutSec?: number;
}

interface ChatCompletionResponse {
  choices: Array<{ message: { role: string; content: string } }>;
  usage?: { prompt_tokens: number; completion_tokens: number };
}

const PRIMARY = {
  baseUrl: process.env.LLM_BASE_URL!,
  apiKey: process.env.LLM_API_KEY!,
  model: process.env.LLM_MODEL!,
};

const FALLBACK = {
  baseUrl: process.env.LLM_FALLBACK_BASE_URL!,
  apiKey: process.env.LLM_FALLBACK_API_KEY!,
  model: process.env.LLM_FALLBACK_MODEL!,
};

/**
 * Single LLM call with automatic primary→fallback failover.
 * Returns the raw assistant text. Callers parse JSON themselves when needed.
 */
export async function llmChat(
  messages: ChatMessage[],
  opts: LlmOptions = {}
): Promise<string> {
  try {
    return await callEndpoint(PRIMARY, messages, opts);
  } catch (e) {
    log.warn("llm.primary_failed_falling_back", {
      error: e instanceof Error ? e.message : String(e),
    });
    return await callEndpoint(FALLBACK, messages, opts);
  }
}

/**
 * JSON-typed convenience wrapper. Adds `response_format` + an explicit
 * instruction in the system prompt to return ONLY JSON. Parses on the way out.
 * Retries once on parse failure.
 */
export async function llmJson<T = unknown>(
  messages: ChatMessage[],
  opts: LlmOptions = {}
): Promise<T> {
  const withJsonHint: ChatMessage[] = [
    {
      role: "system",
      content:
        "Reply with a single valid JSON object. No prose, no markdown fences, no commentary outside the JSON.",
    },
    ...messages,
  ];

  for (let attempt = 0; attempt < 2; attempt++) {
    const raw = await llmChat(withJsonHint, { ...opts, json: true });
    try {
      return JSON.parse(stripCodeFences(raw)) as T;
    } catch {
      if (attempt === 1) {
        log.error("llm.json_parse_failed_twice", { raw: raw.slice(0, 400) });
        throw new Error("LLM returned malformed JSON twice.");
      }
    }
  }
  // unreachable
  throw new Error("unreachable");
}

async function callEndpoint(
  endpoint: { baseUrl: string; apiKey: string; model: string },
  messages: ChatMessage[],
  opts: LlmOptions
): Promise<string> {
  const controller = new AbortController();
  const t = setTimeout(
    () => controller.abort(),
    (opts.timeoutSec ?? 60) * 1000
  );

  try {
    const res = await fetch(`${endpoint.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${endpoint.apiKey}`,
      },
      body: JSON.stringify({
        model: opts.model ?? endpoint.model,
        messages,
        temperature: opts.temperature ?? 0.3,
        max_tokens: opts.maxTokens ?? 2048,
        response_format: opts.json ? { type: "json_object" } : undefined,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(
        `LLM HTTP ${res.status} from ${endpoint.baseUrl}: ${body.slice(0, 200)}`
      );
    }

    const data = (await res.json()) as ChatCompletionResponse;
    const text = data.choices?.[0]?.message?.content ?? "";
    if (!text) throw new Error("LLM returned empty content.");
    return text;
  } finally {
    clearTimeout(t);
  }
}

function stripCodeFences(s: string): string {
  return s
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}
