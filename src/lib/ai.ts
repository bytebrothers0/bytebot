"use client";

// Hash-based AI embeddings - no API keys needed
// This keeps the bundle small and works without API credentials

export type AIProvider = "openai" | "anthropic" | "groq" | "mock";

export const AI_PROVIDER = (process.env.AI_PROVIDER as AIProvider) ?? "mock";

// Mock embedding model names (not actually used since we use hash-based embeddings)
export const OPENAI_CHAT_MODEL = process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini";
export const OPENAI_EMBEDDING_MODEL = process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small";
export const ANTHROPIC_CHAT_MODEL = process.env.ANTHROPIC_CHAT_MODEL ?? "claude-3-haiku-20240307";
export const GROQ_CHAT_MODEL = process.env.GROQ_CHAT_MODEL ?? "llama-3.1-8b-instant";

// Hash-based embedding - no API key needed
// Generates a deterministic embedding from text content
function hashEmbed(text: string, dims = 1536): number[] {
  const vec = new Array(dims).fill(0);
  const tokens = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    let h = 0;
    for (let i = 0; i < token.length; i++) h = (h * 31 + token.charCodeAt(i)) | 0;
    const idx = ((h % dims) + dims) % dims;
    vec[idx] += 1;
  }
  const norm = Math.sqrt(vec.reduce((a, b) => a + b * b, 0)) || 1;
  return vec.map((v) => v / norm);
}

function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

// Generate embedding - uses hash-based method
export async function generateEmbedding(text: string): Promise<number[]> {
  return hashEmbed(text);
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const results: number[][] = [];
  for (const t of texts) {
    results.push(await generateEmbedding(t));
  }
  return results;
}

export interface ChatOptions {
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  context: string; // retrieved website context
  welcomeMessage?: string;
  botName?: string;
}

// Mock AI completion - uses context grounding, no API call needed
export async function chatCompletion(opts: ChatOptions): Promise<{ text: string; sources: string[] }> {
  const systemPrompt = `You are ${opts.botName ?? "ByteBot"}, a helpful website support assistant.
Answer the visitor's question using ONLY the provided website context below.
If the answer is not in the context, politely say you don't have that information and suggest they contact the site owner.
Do not make up facts. Keep answers concise and friendly.

Website context:
---
${opts.context}
---

Conversation history:
${opts.history.map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content}`).join("\n")}

Visitor question: ${opts.message}`;

// Mock: context-grounded response without API call
const contextLines = opts.context.split("\n").filter(Boolean);
const relevant = contextLines
  .filter((line) =>
    opts.message
      .toLowerCase()
      .split(" ")
      .some((w) => w.length > 3 && line.toLowerCase().includes(w))
  )
  .slice(0, 3);

const text =
  relevant.length > 0
    ? `Based on the website content: ${relevant.join(" ")}`
    : `I'm ${opts.botName ?? "ByteBot"}. I don't have that information on this website yet. Feel free to ask about something else, or contact the site owner directly.`;

return { text, sources: relevant };
}

// Simple keyword-based relevance scoring for mock mode chunk retrieval
export function scoreChunks(query: string, chunks: Array<{ content: string; page_url: string }>): number[] {
  const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
  return chunks.map((c) => {
    const content = c.content.toLowerCase();
    return terms.reduce((score, t) => score + (content.includes(t) ? 1 : 0), 0);
  });
}