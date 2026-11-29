import * as cheerio from "cheerio";

export interface ScrapedPage {
  url: string;
  title: string;
  content: string;
}

export function extractText(html: string, url: string): ScrapedPage {
  const $ = cheerio.load(html);

  // Remove non-content elements
  $("script, style, nav, footer, header, iframe, svg, noscript, [hidden]").remove();

  const title = $("title").text().trim() || new URL(url).hostname;

  // Prefer main content area, fall back to body
  const main =
    $("main, article, .content, #content").length > 0
      ? $("main, article, .content, #content").first()
      : $("body");

  let text = main.text();
  text = text.replace(/\n\s*\n/g, "\n").replace(/\s+/g, " ").trim();

  return { url, title, content: text };
}

export function chunkText(text: string, maxChars = 1000, overlap = 200): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + maxChars, text.length);
    if (end < text.length) {
      const lastPeriod = text.lastIndexOf(". ", end - 50);
      if (lastPeriod > start) end = lastPeriod + 2;
    }
    chunks.push(text.slice(start, end).trim());
    start = end - overlap;
    if (start < 0) start = 0;
    if (start >= text.length) break;
  }
  return chunks.filter((c) => c.length > 0);
}

export function extractInternalLinks(html: string, baseUrl: string): string[] {
  const $ = cheerio.load(html);
  const base = new URL(baseUrl);
  const links: string[] = [];
  const seen = new Set([baseUrl]);

  $("a[href]").each((_, el) => {
    const href = $(el).attr("href")!;
    try {
      const resolved = new URL(href, base).toString();
      if (new URL(resolved).hostname === base.hostname && !seen.has(resolved)) {
        seen.add(resolved);
        links.push(resolved);
      }
    } catch {
      // ignore invalid URLs
    }
  });

  return links;
}

export async function fetchPageText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "ByteBot/1.0 (website crawler)" },
    // 20s timeout
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  return res.text();
}
