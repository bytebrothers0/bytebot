ByteBot by ByteBrothers — Complete SaaS Scaffold

Project root: C:\Users\HP\Documents\BYTEBOT\bytebot/

Quick start:
  npm install           # installs all deps (next, shadcn/ui, supabase, framer-motion, etc.)
  npm run dev           # next dev --turbopack → http://localhost:3000
  npm run build:widget  # vite build → public/widget.js (Shadow DOM bundle)

Pages:
  /                     — Landing: hero + BentoGrid (3 modes) + persistent widget
  /login                — Supabase Auth (email/password + Google OAuth)
  /signup               — New user registration
  /dashboard            — Chatbot list + "Create New Chatbot" form
  /dashboard/[chatbotId] — Studio: 3 tabbed modes (Preview, Customize, Embed)

Key features:
  • Training: URL → crawl (≤15 pages) → cheerio extract → chunk → embeddings → Supabase pgvector
  • Chat: Similarity search via match_document_chunks RPC → strict system prompt → streaming responses
  • Studio Preview: Live sandbox with source citations
  • Studio Customize: Visual editor (name, welcome message, primary color #2563EB, theme, position) → live preview
  • Studio Embed: One-click <script> snippet + install guides (HTML, React/Next.js, WordPress)
  • Widget: Shadow DOM styles isolation, floating launcher, expandable chat, typing indicators, "Powered by ByteBot • ByteBrothers" footer

Design: Neutral monochrome (#FAFAFA light / #09090B dark), #2563EB accent only,
shadcn/ui primitives, Framer Motion transitions, Plus Jakarta Sans + JetBrains Mono typography.

All AI/embedding configuration via AI_PROVIDER env var (openai | anthropic | groq | mock).
.env.local.example included with all variables.

Database: supabase/schema.sql (chatbots RLS, document_chunks vector(1536) + match_document_chunks RPC, chat_logs).