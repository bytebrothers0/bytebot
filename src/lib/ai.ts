import { execSync } from "node:child_process";
import OpenAI from "openai";
import Anthropic from "anthropic";

export type AIProvider = "openai" | "anthropic" | "groq" | "mock";

export const AI_PROVIDER = (process.env.AI_PROVIDER as AIProvider) ?? "mock";

export const OPENAI_CHAT_MODEL = process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini";
export const OPENAI_EMBEDDING_MODEL =
  process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small";
export const ANTHROPIC_CHAT_MODEL =
  process.env.ANTHROPIC_CHAT_MODEL ?? "claude-3-haiku-20240307";
export const GROQ_CHAT_MODEL = process.env.GROQ_CHAT_MODEL ?? "llama-3.1-8b-instant";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY ?? "" });
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? "" });

// Deterministic hash-based embedding used when no AI provider is configured.
// Keeps the RAG flow functional in dev/demo without an API key.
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

export async function generateEmbedding(text: string): Promise<number[]> {
  if (AI_PROVIDER === "openai" && process.env.OPENAI_API_KEY) {
    const resp = await openai.embeddings.create({
      model: OPENAI_EMBEDDING_MODEL,
      input: text,
    });
    return resp.data[0].embedding;
  }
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

  if (AI_PROVIDER === "openai" && process.env.OPENAI_API_KEY) {
    const stream = await openai.chat.completions.create({
      model: OPENAI_CHAT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: opts.message },
      ],
      temperature: 0.3,
      stream: true,
    });
    let text = "";
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? "";
      text += delta;
    }
    return { text, sources: [] };
  }

  if (AI_PROVIDER === "anthropic" && process.env.ANTHROPIC_API_KEY) {
    const resp = await anthropic.messages.create({
      model: ANTHROPIC_CHAT_MODEL,
      max_tokens: 500,
      system: systemPrompt,
      messages: [{ role: "user", content: opts.message }],
      temperature: 0.3,
    });
    const text = resp.content.map((c) => (c.type === "text" ? c.text : "")).join("");
    return { text, sources: [] };
  }

  if (AI_PROVIDER === "groq" && process.env.GROQ_API_KEY) {
    // Groq is OpenAI-compatible
    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });
    const stream = await groq.chat.completions.create({
      model: GROQ_CHAT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: opts.message },
      ],
      temperature: 0.3,
      stream: true,
    });
    let text = "";
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? "";
      text += delta;
    }
    return { text, sources: [] };
  }

  // Mock: deterministic, context-grounded fallback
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
