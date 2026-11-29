import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { generateEmbedding } from "@/lib/ai";
import { extractText, chunkText, extractInternalLinks, fetchPageText } from "@/lib/scrape";

const MAX_PAGES = 15;

export const runtime = "nodejs";

export async function POST(req: Request) {
  const supabase = createAdminClient();
  const { url, chatbotId } = (await req.json()) as { url?: string; chatbotId?: string };

  if (!url || !chatbotId) {
    return NextResponse.json({ error: "url and chatbotId are required" }, { status: 400 });
  }

  let normalized: URL;
  try {
    normalized = new URL(url);
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  const visited = new Set<string>();
  const queue: string[] = [normalized.toString()];
  const pages: Array<{ url: string; title: string; content: string }> = [];

  while (queue.length > 0 && pages.length < MAX_PAGES) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);

    let html: string;
    try {
      html = await fetchPageText(current);
    } catch {
      continue;
    }

    const page = extractText(html, current);
    if (page.content.length > 50) pages.push(page);

    const links = extractInternalLinks(html, current);
    for (const link of links) {
      if (!visited.has(link) && pages.length + queue.length < MAX_PAGES) {
        queue.push(link);
      }
    }
  }

  // Chunk + embed + insert
  const chunksToInsert: Array<{
    chatbot_id: string;
    page_url: string;
    content: string;
    embedding: number[];
  }> = [];

  for (const page of pages) {
    const chunks = chunkText(page.content);
    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk);
      chunksToInsert.push({
        chatbot_id: chatbotId,
        page_url: page.url,
        content: chunk,
        embedding,
      });
    }
  }

  if (chunksToInsert.length > 0) {
    const { error } = await supabase
      .from("document_chunks")
      .insert(chunksToInsert);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({
    ok: true,
    pagesCrawled: pages.length,
    chunksStored: chunksToInsert.length,
  });
}
