"use client";

// AI provider configuration
// Supported providers: openai | anthropic | groq | kilo | mock

export type AIProvider = "openai" | "anthropic" | "groq" | "kilo" | "mock";

export const AI_PROVIDER = (process.env.AI_PROVIDER as AIProvider) ?? "mock";

// Model names per provider
export const OPENAI_CHAT_MODEL = process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini";
export const OPENAI_EMBEDDING_MODEL = process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small";
export const ANTHROPIC_CHAT_MODEL = process.env.ANTHROPIC_CHAT_MODEL ?? "claude-3-haiku-20240307";
export const GROQ_CHAT_MODEL = process.env.GROQ_CHAT_MODEL ?? "llama-3.1-8b-instant";
export const KIRO_CHAT_MODEL = process.env.KIRO_CHAT_MODEL ?? "kilo-auto/free";
export const KIRO_EMBEDDING_MODEL = process.env.KIRO_EMBEDDING_MODEL ?? "kilo-embed";

// --- Hash-based embedding (no API key needed) ---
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

// Generate embedding - uses hash-based method when no API key is configured
export async function generateEmbedding(text: string): Promise<number[]> {
  // Always use hash-based embedding since it works without API keys
  return hashEmbed(text);
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const results: number[][] = [];
  for (const t of texts) {
    results.push(await generateEmbedding(t));
  }
  return results;
}

// --- AI Completion per provider ---

// Mock AI completion - uses context grounding, no API call needed
export async function chatCompletion(opts: {
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  context: string; // retrieved website context
  welcomeMessage?: string;
  botName?: string;
  provider?: AIProvider;
}): Promise<{ text: string; sources: string[] }> {
  const provider = opts.provider ?? AI_PROVIDER;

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

  // Provider-specific handling
  if (provider === "kilo") {
    return handleKiloCompletion(opts.message, opts.context, opts.botName);
  }

  // Mock: context-grounded response without API call (default)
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

// Handle Kilo AI completion via gateway
async function handleKiloCompletion(
  message: string,
  context: string,
  botName: string
): Promise<{ text: string; sources: string[] }> {
  const KIRO_API_URL = "https://ai-gateway.kilo.ai/api/v1/chat/completions";

  // Try each free model until one works
  const models = [
    "kilo-auto/free",
    "google/gemma-4-26b-a4b-it:free",
    "z-ai/glm-5:free",
    "z-ai/glm-5.3-flash",
    "minimax/minimax-m2.1:free",
  ];

  for (const model of models) {
    try {
      const response = await fetch(KIRO_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Note: Kilo AI may require auth header; add if needed
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: "user", content: message }],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.warn(`Kilo model ${model} failed: ${response.status} ${errorText}`);
        continue; // Try next model
      }

      const data = (await response.json()) as {
        choices: Array<{ message: { content: string } }>;
      };

      if (data.choices && data.choices[0] && data.choices[0].message) {
        const text = data.choices[0].message.content
          .replace(/<[^>]+>/g, "")
          .trim();

        return {
          text: text || `I'm ${botName}. I received a response from Kilo AI but the content was empty.`,
          sources: [],
        };
      }

      console.warn(`Kilo model ${model} returned unexpected format:`, data);
      continue;
    } catch (error) {
      console.warn(`Kilo model ${model} error:`, error.message);
      continue; // Try next model
    }
  }

  // If all models failed, fall back to mock response
  const contextLines = context.split("\n").filter(Boolean);
  const relevant = contextLines
    .filter((line) =>
      message
        .toLowerCase()
        .split(" ")
        .some((w) => w.length > 3 && line.toLowerCase().includes(w))
    )
    .slice(0, 3);

  const fallbackText =
    relevant.length > 0
      ? `Based on the website content: ${relevant.join(" ")}`
      : `I'm ${botName}. I don't have that information on this website yet. Feel free to ask about something else, or contact the site owner directly.`;

  return { text: fallbackText, sources: relevant };
}

// Simple keyword-based relevance scoring for mock mode chunk retrieval
export function scoreChunks(query: string, chunks: Array<{ content: string; page_url: string }>): number[] {
  const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
  return chunks.map((c) => {
    const content = c.content.toLowerCase();
    return terms.reduce((score, t) => score + (content.includes(t) ? 1 : 0), 0);
  });
}