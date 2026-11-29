import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { generateEmbedding, chatCompletion, scoreChunks } from "@/lib/ai";

const rateLimit = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 30;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(ip);
  if (!entry || now > entry.reset) {
    rateLimit.set(ip, { count: 1, reset: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_REQUESTS) return false;
  entry.count += 1;
  return true;
}

export const runtime = "nodejs";

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const supabase = createAdminClient();
  let body: { chatbotId?: string; message?: string; history?: Array<{ role: string; content: string }> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { chatbotId, message, history = [] } = body;
  if (!chatbotId || !message) {
    return NextResponse.json({ error: "chatbotId and message are required" }, { status: 400 });
  }

  // 1. Embed the user's message
  const queryEmbedding = await generateEmbedding(message);

  // 2. Similarity search
  const { data: chunks, error: rpcError } = await supabase.rpc("match_document_chunks", {
    p_chatbot_id: chatbotId,
    p_embedding: queryEmbedding,
    p_match_threshold: 0.25,
    p_match_count: 5,
  });

  if (rpcError) {
    return NextResponse.json({ error: rpcError.message }, { status: 500 });
  }

  // Build context from retrieved chunks
  const context = (chunks ?? [])
    .map((c: { page_url: string; content: string }) => `[${c.page_url}] ${c.content}`)
    .join("\n---\n");

  // Fallback scoring if no chunks returned (mock/dev)
  let relevantChunks = chunks ?? [];
  if (relevantChunks.length === 0) {
    const { data: allChunks } = await supabase
      .from("document_chunks")
      .select("page_url, content")
      .eq("chatbot_id", chatbotId)
      .limit(50);
    const scored = scoreChunks(message, (allChunks ?? []).map((c: any) => ({ content: c.content, page_url: c.page_url })));
    const top = scored
      .map((s, i) => ({ score: s, chunk: allChunks![i] }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    relevantChunks = top.map((x) => x.chunk);
  }

  const finalContext = relevantChunks
    .map((c: { page_url: string; content: string }) => `[${c.page_url}] ${c.content}`)
    .join("\n---\n");

  // 3. Chat completion (strictly grounded)
  const { text } = await chatCompletion({
    message,
    history: history as any,
    context: finalContext,
    botName: "ByteBot",
  });

  // 4. Log the chat
  await supabase.from("chat_logs").insert({
    chatbot_id: chatbotId,
    user_message: message,
    bot_response: text,
  });

  const sources = relevantChunks.map((c: { page_url: string }) => c.page_url);

  return NextResponse.json({ response: text, sources });
}
